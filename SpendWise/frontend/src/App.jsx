import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
} from 'chart.js';

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'spendwise_auth_token';
const categories = ['Food & Dining', 'Transport', 'Shopping', 'Bills & Utilities', 'Health', 'Education', 'Entertainment', 'Salary', 'Freelance', 'Other'];
const categoryIcons = {
  'Food & Dining': '☕',
  Transport: '↗',
  Shopping: '◇',
  'Bills & Utilities': '▤',
  Health: '✚',
  Education: '▣',
  Entertainment: '♫',
  Salary: '↙',
  Freelance: '✦',
  Other: '◈'
};
const chartColors = ['#9478d0', '#b49add', '#c5a7df', '#d7bddf', '#e0cbe8', '#a58bd8', '#8065b7', '#c7b8df', '#d9c9ed', '#b8a6d5'];

async function apiRequest(path, token, options = {}) {
  const headers = { ...options.headers };
  if (options.body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error('Cannot reach the SpendWise API. Start the backend and check its MongoDB connection, then try again.');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status}).`);
  return payload;
}

function formatMoney(value, currency = 'INR') {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(value) || 0);
  } catch {
    return `${currency} ${(Number(value) || 0).toFixed(2)}`;
  }
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function dateInputValue(date = new Date()) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase() || 'U';
}

function Toast({ message }) {
  if (!message) return null;
  return <div className="toast" role="status">{message}</div>;
}

function AuthScreen({ onAuthenticated, notify }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await apiRequest(`/auth/${mode}`, null, {
        method: 'POST',
        body: JSON.stringify(form)
      });
      localStorage.setItem(TOKEN_KEY, result.token);
      onAuthenticated(result.token, result.user);
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <Brand />
        <div className="auth-tabs" role="tablist" aria-label="Account access">
          <button type="button" className={mode === 'login' ? 'auth-tab active' : 'auth-tab'} onClick={() => setMode('login')}>Login</button>
          <button type="button" className={mode === 'signup' ? 'auth-tab active' : 'auth-tab'} onClick={() => setMode('signup')}>Create account</button>
        </div>
        <h1>{mode === 'login' ? 'Welcome back' : 'Start your money journey'}</h1>
        <p className="auth-intro">{mode === 'login' ? 'Sign in to view your personal finance dashboard.' : 'Create an account to save and manage your finances.'}</p>
        <form className="form-stack" onSubmit={submit}>
          {mode === 'signup' && <label>Full name<input autoComplete="name" maxLength="40" required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="Jane Doe" /></label>}
          <label>Email<input autoComplete="email" type="email" required value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label>
          <label>Password<input autoComplete={mode === 'login' ? 'current-password' : 'new-password'} type="password" minLength="8" required value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} placeholder="At least 8 characters" /></label>
          <button className="primary-btn full-btn" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}</button>
        </form>
        <p className="auth-caption">Your records are saved to your SpendWise account.</p>
      </section>
    </main>
  );
}

function Brand() {
  return <div className="brand"><span className="brand-mark">S</span><span>SpendWise</span></div>;
}

function StatCard({ label, value, note, icon, tone }) {
  return (
    <article className="stat-card">
      <div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}>{icon}</span></div>
      <div className="stat-value">{value}</div>
      <p className="stat-note">{note}</p>
    </article>
  );
}

function TransactionTable({ items, onDelete, currency, emptyText = 'No transactions yet.' }) {
  if (!items.length) return <div className="empty-state"><div className="empty-symbol">↔</div><strong>{emptyText}</strong></div>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>TYPE</th><th className="right">AMOUNT</th><th /></tr></thead>
        <tbody>
          {items.map(transaction => (
            <tr key={transaction._id}>
              <td><div className="transaction-name"><span className="tx-icon">{categoryIcons[transaction.category] || '◈'}</span><span>{transaction.name}{transaction.note && <small className="tx-sub">{transaction.note}</small>}</span></div></td>
              <td><span className="category-pill">{transaction.category}</span></td>
              <td>{formatDate(transaction.date)}</td>
              <td className={transaction.type === 'income' ? 'type-income' : 'type-expense'}>{transaction.type === 'income' ? 'Income' : 'Expense'}</td>
              <td className={`right ${transaction.type === 'income' ? 'type-income' : 'type-expense'}`}>{transaction.type === 'income' ? '+' : '−'}{formatMoney(transaction.amount, currency)}</td>
              <td><button className="delete-btn" onClick={() => onDelete(transaction)} aria-label={`Delete ${transaction.name}`} title="Delete transaction">×</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Modal({ title, eyebrow, onClose, children }) {
  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading"><div><p className="eyebrow">{eyebrow}</p><h2 id="modal-title">{title}</h2></div><button className="close-btn" onClick={onClose} aria-label="Close">×</button></div>
        {children}
      </section>
    </div>
  );
}

const navItems = [
  ['dashboard', '▦', 'Dashboard'],
  ['transactions', '↔', 'Transactions'],
  ['analytics', '▥', 'Analytics'],
  ['budgets', '◎', 'Budgets'],
  ['profile', '◉', 'Profile']
];

function getChartOptions(currency) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { usePointStyle: true, color: '#766d83', padding: 18, font: { family: 'DM Sans', size: 11 } } },
      tooltip: { callbacks: { label: context => `${context.dataset.label || context.label}: ${formatMoney(context.raw, currency)}` } }
    },
    scales: {
      x: { grid: { color: 'rgba(119, 97, 151, 0.1)' }, ticks: { color: '#766d83' } },
      y: { beginAtZero: true, grid: { color: 'rgba(119, 97, 151, 0.1)' }, ticks: { color: '#766d83' } }
    }
  };
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [view, setView] = useState('dashboard');
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [transactionModal, setTransactionModal] = useState(false);
  const [budgetModal, setBudgetModal] = useState(false);
  const [transactionForm, setTransactionForm] = useState({ name: '', amount: '', date: dateInputValue(), category: 'Food & Dining', note: '', type: 'expense' });
  const [budgetInput, setBudgetInput] = useState('');
  const [saving, setSaving] = useState(false);

  const notify = useCallback(message => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  }, []);

  const authenticate = useCallback((authToken, account) => {
    localStorage.setItem(TOKEN_KEY, authToken);
    setToken(authToken);
    setUser(account);
    setLoading(true);
    setError('');
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    Promise.all([apiRequest('/auth/me', token), apiRequest('/transactions', token)])
      .then(([profileResult, transactionResult]) => {
        if (!active) return;
        setUser(profileResult.user);
        setTransactions(transactionResult.transactions);
      })
      .catch(loadError => {
        if (!active) return;
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
        if (loadError.message !== 'Your session has expired. Please sign in again.' && loadError.message !== 'Please sign in to continue.') {
          setError(loadError.message);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  const currency = user?.currency || 'INR';
  const sortedTransactions = useMemo(
    () => [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date) || new Date(b.createdAt) - new Date(a.createdAt)),
    [transactions]
  );
  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return sortedTransactions;
    return sortedTransactions.filter(transaction => [transaction.name, transaction.category, transaction.type, transaction.note].join(' ').toLowerCase().includes(query));
  }, [search, sortedTransactions]);
  const income = transactions.filter(item => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions.filter(item => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
  const currentMonthExpenses = transactions.filter(item => {
    const date = new Date(item.date);
    const now = new Date();
    return item.type === 'expense' && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).reduce((sum, item) => sum + item.amount, 0);
  const budget = Number(user?.monthlyBudget) || 15000;
  const budgetPercent = budget ? Math.round(currentMonthExpenses / budget * 100) : 0;
  const remainingBudget = budget - currentMonthExpenses;

  const analytics = useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      return { key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`, label: date.toLocaleDateString('en-IN', { month: 'short' }), income: 0, expense: 0 };
    });
    const monthMap = new Map(months.map(month => [month.key, month]));
    const categoryTotals = {};
    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      const month = monthMap.get(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
      if (!month) return;
      month[transaction.type] += transaction.amount;
      if (transaction.type === 'expense') categoryTotals[transaction.category] = (categoryTotals[transaction.category] || 0) + transaction.amount;
    });
    const categoryEntries = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    return {
      months,
      income: months.reduce((sum, month) => sum + month.income, 0),
      expense: months.reduce((sum, month) => sum + month.expense, 0),
      categoryEntries
    };
  }, [transactions]);

  async function saveTransaction(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await apiRequest('/transactions', token, { method: 'POST', body: JSON.stringify({ ...transactionForm, amount: Number(transactionForm.amount) }) });
      setTransactions(current => [result.transaction, ...current]);
      setTransactionModal(false);
      setTransactionForm({ name: '', amount: '', date: dateInputValue(), category: 'Food & Dining', note: '', type: 'expense' });
      notify('Transaction saved.');
    } catch (saveError) {
      notify(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteTransaction(transaction) {
    if (!window.confirm(`Delete "${transaction.name}"?`)) return;
    try {
      await apiRequest(`/transactions/${transaction._id}`, token, { method: 'DELETE' });
      setTransactions(current => current.filter(item => item._id !== transaction._id));
      notify('Transaction deleted.');
    } catch (deleteError) {
      notify(deleteError.message);
    }
  }

  async function saveBudget(event) {
    event.preventDefault();
    try {
      const result = await apiRequest('/auth/profile', token, { method: 'PATCH', body: JSON.stringify({ monthlyBudget: Number(budgetInput) }) });
      setUser(result.user);
      setBudgetModal(false);
      notify('Monthly budget updated.');
    } catch (saveError) {
      notify(saveError.message);
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const updates = Object.fromEntries(form.entries());
    try {
      const result = await apiRequest('/auth/profile', token, { method: 'PATCH', body: JSON.stringify(updates) });
      setUser(result.user);
      notify('Profile updated successfully.');
    } catch (saveError) {
      notify(saveError.message);
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setTransactions([]);
    setView('dashboard');
  }

  if (loading) return <div className="loading-screen"><span className="loading-mark">S</span><p>Preparing your finances…</p></div>;
  if (!token || !user) return <><AuthScreen onAuthenticated={authenticate} notify={notify} />{error && <Toast message={error} />}{toast && <Toast message={toast} />}</>;

  const categoryTotals = {};
  transactions.filter(item => item.type === 'expense').forEach(item => {
    categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
  });
  const categoryData = Object.entries(categoryTotals);
  const spendingChart = {
    labels: categoryData.length ? categoryData.map(([category]) => category) : ['No expenses'],
    datasets: [{ data: categoryData.length ? categoryData.map(([, amount]) => amount) : [1], backgroundColor: chartColors, borderWidth: 0, hoverOffset: 6 }]
  };
  const monthlyChart = {
    labels: analytics.months.map(month => month.label),
    datasets: [
      { label: 'Income', data: analytics.months.map(month => month.income), borderColor: '#9478d0', backgroundColor: 'rgba(148, 120, 208, 0.12)', fill: true, tension: 0.35 },
      { label: 'Expenses', data: analytics.months.map(month => month.expense), borderColor: '#c5a7df', backgroundColor: 'rgba(197, 167, 223, 0.14)', fill: true, tension: 0.35 }
    ]
  };
  const categoryChart = {
    labels: analytics.categoryEntries.map(([category]) => category),
    datasets: [{ label: 'Spent', data: analytics.categoryEntries.map(([, amount]) => amount), backgroundColor: '#a58bd8', borderRadius: 7, maxBarThickness: 24 }]
  };
  const currentChartOptions = getChartOptions(currency);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <p className="nav-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {navItems.map(([id, icon, label]) => <button key={id} className={`nav-item ${view === id ? 'active' : ''}`} onClick={() => { setView(id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><span>{icon}</span>{label}</button>)}
        </nav>
        <div className="sidebar-bottom"><div className="tip-icon">✦</div><strong>Small steps add up</strong><p>Track today. Build a better tomorrow.</p></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><p className="eyebrow">PERSONAL FINANCE</p><h1>{navItems.find(item => item[0] === view)?.[2]}</h1></div>
          <div className="top-actions"><span className="date-pill">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span><button className="ghost-btn" onClick={logout}>Logout</button><button className="primary-btn" onClick={() => setTransactionModal(true)}>＋ Add transaction</button></div>
        </header>
        {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error">×</button></div>}

        {view === 'dashboard' && <section className="view-content">
          <div className="welcome-row"><div><h2>Your money, in focus.</h2><p>A clear picture of where your money goes.</p></div><span className="status-dot">Live overview</span></div>
          <div className="stats-grid">
            <StatCard label="Total balance" value={formatMoney(income - expenses, currency)} note="Income minus expenses" icon="◈" tone="purple" />
            <StatCard label="Total income" value={formatMoney(income, currency)} note="Money received" icon="↗" tone="green" />
            <StatCard label="Total expenses" value={formatMoney(expenses, currency)} note="Money spent" icon="↘" tone="orange" />
            <StatCard label="Monthly budget" value={formatMoney(budget, currency)} note={remainingBudget >= 0 ? `${formatMoney(remainingBudget, currency)} left this month` : 'Budget exceeded'} icon="◎" tone="blue" />
          </div>
          <div className="content-grid">
            <article className="panel"><div className="panel-heading"><div><h3>Spending overview</h3><p>Your expense categories</p></div><span className="mini-tag">All time</span></div><div className="chart-wrap">{categoryData.length ? <Doughnut data={spendingChart} options={{ ...currentChartOptions, cutout: '68%', plugins: { ...currentChartOptions.plugins, legend: { position: 'right', labels: currentChartOptions.plugins.legend.labels } } }} /> : <EmptyChart text="Add an expense to see your spending breakdown." />}</div></article>
            <article className="panel"><div className="panel-heading"><div><h3>Monthly budget</h3><p>Keep spending on track</p></div><button className="text-btn" onClick={() => { setBudgetInput(String(budget)); setBudgetModal(true); }}>Edit</button></div><div className="budget-number"><strong>{formatMoney(currentMonthExpenses, currency)}</strong><span>{budgetPercent}% used</span></div><div className="progress-track"><div className={`progress-fill ${budgetPercent > 100 ? 'over-budget' : ''}`} style={{ width: `${Math.min(100, Math.max(0, budgetPercent))}%` }} /></div><div className="budget-foot"><span>Spent</span><strong>{formatMoney(currentMonthExpenses, currency)}</strong></div><div className="budget-foot"><span>Remaining</span><strong>{formatMoney(Math.max(0, remainingBudget), currency)}</strong></div><div className="budget-message">{remainingBudget < 0 ? 'You’ve gone over budget. Review your recent expenses.' : budgetPercent >= 80 ? 'You’re getting close to your monthly limit.' : 'You’re off to a fresh start. Keep it going!'}</div></article>
          </div>
          <article className="panel transactions-panel"><div className="panel-heading"><div><h3>Recent transactions</h3><p>Your latest money moves</p></div><button className="text-btn" onClick={() => setView('transactions')}>View all →</button></div><TransactionTable items={sortedTransactions.slice(0, 5)} currency={currency} onDelete={deleteTransaction} emptyText="No transactions yet. Add your first one to get started." /></article>
        </section>}

        {view === 'transactions' && <section className="view-content">
          <div className="section-intro"><div><h2>All transactions</h2><p>Review and manage your money moves.</p></div><input className="search-input" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search transactions…" aria-label="Search transactions" /></div>
          <article className="panel transactions-panel"><TransactionTable items={filteredTransactions} currency={currency} onDelete={deleteTransaction} emptyText="No matching transactions." /></article>
        </section>}

        {view === 'analytics' && <section className="view-content">
          <div className="section-intro"><div><h2>Your financial analytics</h2><p>Explore income, spending, and category trends over the last six months.</p></div></div>
          <div className="stats-grid analytics-stats">
            <StatCard label="Income · 6 months" value={formatMoney(analytics.income, currency)} note="Recorded income" icon="↗" tone="green" />
            <StatCard label="Expenses · 6 months" value={formatMoney(analytics.expense, currency)} note="Recorded spending" icon="↘" tone="orange" />
            <StatCard label="Net cash flow" value={formatMoney(analytics.income - analytics.expense, currency)} note="Income minus expenses" icon="⇄" tone="blue" />
            <StatCard label="Top expense category" value={analytics.categoryEntries[0]?.[0] || '—'} note={analytics.categoryEntries[0] ? formatMoney(analytics.categoryEntries[0][1], currency) : 'By total amount spent'} icon="★" tone="purple" />
          </div>
          <div className="analytics-grid">
            <article className="panel analytics-panel"><div className="panel-heading"><div><h3>Monthly cash flow</h3><p>Income and expenses by month</p></div><span className="mini-tag">Last 6 months</span></div><div className="analytics-chart-wrap">{transactions.length ? <Line data={monthlyChart} options={currentChartOptions} /> : <EmptyChart text="Add transactions to see your monthly cash flow." />}</div></article>
            <article className="panel analytics-panel"><div className="panel-heading"><div><h3>Spending by category</h3><p>Expense totals for the last six months</p></div></div><div className="analytics-chart-wrap">{analytics.categoryEntries.length ? <Bar data={categoryChart} options={{ ...currentChartOptions, indexAxis: 'y', plugins: { ...currentChartOptions.plugins, legend: { display: false } } }} /> : <EmptyChart text="Add expenses to see your category breakdown." />}</div></article>
          </div>
        </section>}

        {view === 'budgets' && <section className="view-content">
          <div className="section-intro"><div><h2>Budget planner</h2><p>Give every rupee a purpose.</p></div><button className="primary-btn" onClick={() => { setBudgetInput(String(budget)); setBudgetModal(true); }}>✎ Set monthly budget</button></div>
          <article className="panel budget-large"><div className="budget-large-top"><div><span className="eyebrow">YOUR MONTHLY PLAN</span><h2>{formatMoney(budget, currency)}</h2><p>Monthly spending limit</p></div><div className="budget-ring"><span>{budgetPercent}%</span><small>used</small></div></div><div className="progress-track large"><div className={`progress-fill ${budgetPercent > 100 ? 'over-budget' : ''}`} style={{ width: `${Math.min(100, Math.max(0, budgetPercent))}%` }} /></div><div className="budget-summary"><div><span className="legend-dot purple-dot" /><span>Spent</span><strong>{formatMoney(currentMonthExpenses, currency)}</strong></div><div><span className="legend-dot green-dot" /><span>Remaining</span><strong>{formatMoney(Math.max(0, remainingBudget), currency)}</strong></div></div><p className="budget-advice">{remainingBudget < 0 ? 'Your expenses are above your budget. Consider reviewing categories and adjusting your plan.' : `You have ${formatMoney(Math.max(0, remainingBudget), currency)} left this month. Keep logging transactions to stay on track.`}</p></article>
        </section>}

        {view === 'profile' && <section className="view-content">
          <div className="section-intro"><div><h2>Profile</h2><p>Manage your SpendWise account.</p></div></div>
          <article className="panel profile-panel">
            <div className="profile-header"><div className="profile-badge">{initials(user.name)}</div><div><p className="eyebrow">ACCOUNT HOLDER</p><h3>{user.name}</h3></div></div>
            <form className="profile-form" onSubmit={saveProfile}>
              <div className="profile-grid">
                <label>Full name<input name="name" defaultValue={user.name} required minLength="2" maxLength="40" /></label>
                <label>Email<input type="email" value={user.email} disabled /></label>
                <label>Phone<input name="phone" defaultValue={user.phone} maxLength="20" placeholder="+91 98765 43210" /></label>
                <label>City<input name="city" defaultValue={user.city} maxLength="40" placeholder="Bengaluru" /></label>
                <label>Occupation<input name="occupation" defaultValue={user.occupation} maxLength="40" placeholder="Product Designer" /></label>
                <label>Currency<select name="currency" defaultValue={user.currency}><option value="INR">INR (₹)</option><option value="USD">USD ($)</option><option value="EUR">EUR (€)</option></select></label>
                <label>Monthly goal<input name="goal" defaultValue={user.goal} maxLength="120" placeholder="Save for a trip" /></label>
                <label className="full-span">About me<textarea name="about" defaultValue={user.about} rows="3" maxLength="160" placeholder="Short financial focus or life goal" /></label>
              </div>
              <div className="profile-actions"><button className="primary-btn">Save changes</button><button className="ghost-btn" type="button" onClick={logout}>Logout</button></div>
            </form>
            <div className="profile-meta"><div><span>Member since</span><strong>{user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—'}</strong></div><div><span>Current plan</span><strong>Personal</strong></div><div><span>Account</span><strong>Active</strong></div></div>
          </article>
        </section>}
        <footer>SpendWise <span>•</span> Your personal finance companion</footer>
      </main>

      {transactionModal && <Modal title="Add transaction" eyebrow="MONEY MOVEMENT" onClose={() => setTransactionModal(false)}>
        <form className="form-stack" onSubmit={saveTransaction}>
          <div className="type-toggle">{['expense', 'income'].map(type => <button type="button" key={type} className={`type-choice ${transactionForm.type === type ? 'selected' : ''}`} onClick={() => setTransactionForm({ ...transactionForm, type, category: type === 'income' ? 'Salary' : 'Food & Dining' })}>{type === 'income' ? 'Income' : 'Expense'}</button>)}</div>
          <label>Transaction name<input value={transactionForm.name} onChange={event => setTransactionForm({ ...transactionForm, name: event.target.value })} required maxLength="70" placeholder="e.g. Groceries, Salary" /></label>
          <div className="form-row"><label>Amount ({currency})<input type="number" min="0.01" step="0.01" value={transactionForm.amount} onChange={event => setTransactionForm({ ...transactionForm, amount: event.target.value })} required placeholder="0.00" /></label><label>Date<input type="date" value={transactionForm.date} onChange={event => setTransactionForm({ ...transactionForm, date: event.target.value })} required /></label></div>
          <label>Category<select value={transactionForm.category} onChange={event => setTransactionForm({ ...transactionForm, category: event.target.value })}>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
          <label>Note <span className="optional">(optional)</span><input value={transactionForm.note} onChange={event => setTransactionForm({ ...transactionForm, note: event.target.value })} maxLength="120" placeholder="Add a short note" /></label>
          <button className="primary-btn full-btn" disabled={saving}>{saving ? 'Saving…' : 'Save transaction'}</button>
        </form>
      </Modal>}

      {budgetModal && <Modal title="Monthly budget" eyebrow="PLAN AHEAD" onClose={() => setBudgetModal(false)}>
        <form className="form-stack" onSubmit={saveBudget}><p className="modal-help">Choose the maximum amount you want to spend each month.</p><label>Budget amount ({currency})<input type="number" min="1" step="1" value={budgetInput} onChange={event => setBudgetInput(event.target.value)} required /></label><button className="primary-btn full-btn">Save budget</button></form>
      </Modal>}
      {toast && <Toast message={toast} />}
    </div>
  );
}

function EmptyChart({ text }) {
  return <div className="empty-chart"><div className="empty-symbol">✦</div>{text}</div>;
}
