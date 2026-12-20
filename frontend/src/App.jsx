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
import LandingShowcase from './components/LandingShowcase';
import { AnimatedNumber, SpotlightCard } from './components/MotionPrimitives';
import { createInitialDemoState, loadDemoState, saveDemoState } from './data/demoData';

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');
const TOKEN_KEY = 'spendwise_auth_token';
const DEMO_MODE_KEY = 'spendwise_demo_mode';
const THEME_KEY = 'spendwise_theme';

const categories = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Bills & Utilities',
  'Health',
  'Education',
  'Entertainment',
  'Salary',
  'Freelance',
  'Other'
];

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

const chartColors = [
  '#9478d0',
  '#b49add',
  '#7e63ba',
  '#5aa886',
  '#6685bd',
  '#c5a7df',
  '#d2916c',
  '#a58bd8',
  '#d9c9ed',
  '#8c7fa8'
];

async function apiRequest(path, token, options = {}) {
  const headers = { ...options.headers };
  if (options.body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error('Cannot reach the SpendWise API right now. You can explore using Interactive Demo Mode anytime.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status}).`);
  return payload;
}

function formatMoney(value, currency = 'INR') {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 2
    }).format(Number(value) || 0);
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
  return (
    <div className="toast" role="status" key={message}>
      <span className="toast-dot" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark">S</span>
      <span>SpendWise</span>
    </div>
  );
}

function StatCard({ label, rawValue, textValue, currency, note, icon, tone, delay = 0 }) {
  return (
    <SpotlightCard className="stat-card" style={{ '--stagger': `${delay}ms` }}>
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${tone}`}>{icon}</span>
      </div>
      <div className="stat-value tabular">
        {typeof rawValue === 'number' ? (
          <AnimatedNumber value={rawValue} formatter={val => formatMoney(val, currency)} />
        ) : (
          textValue
        )}
      </div>
      <p className="stat-note">{note}</p>
    </SpotlightCard>
  );
}

function TransactionTable({ items, onDeleteRequest, currency, emptyText = 'No transactions yet.' }) {
  if (!items.length) {
    return (
      <div className="empty-state">
        <div className="empty-symbol">↔</div>
        <strong>{emptyText}</strong>
      </div>
    );
  }
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>TRANSACTION</th>
            <th>CATEGORY</th>
            <th>DATE</th>
            <th>TYPE</th>
            <th className="right">AMOUNT</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((transaction, index) => (
            <tr key={transaction._id} style={{ '--row-delay': `${Math.min(index, 10) * 35}ms` }}>
              <td>
                <div className="transaction-name">
                  <span className="tx-icon">{categoryIcons[transaction.category] || '◈'}</span>
                  <span>
                    {transaction.name}
                    {transaction.note && <small className="tx-sub">{transaction.note}</small>}
                  </span>
                </div>
              </td>
              <td>
                <span className="category-pill">{transaction.category}</span>
              </td>
              <td className="tabular">{formatDate(transaction.date)}</td>
              <td className={transaction.type === 'income' ? 'type-income' : 'type-expense'}>
                {transaction.type === 'income' ? 'Income' : 'Expense'}
              </td>
              <td className={`right tabular ${transaction.type === 'income' ? 'type-income' : 'type-expense'}`}>
                {transaction.type === 'income' ? '+' : '−'}
                {formatMoney(transaction.amount, currency)}
              </td>
              <td>
                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => onDeleteRequest(transaction)}
                  aria-label={`Delete ${transaction.name}`}
                  title="Delete transaction"
                >
                  ×
                </button>
              </td>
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
    <div
      className="modal-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 id="modal-title">{title}</h2>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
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

function getChartOptions(currency, isDark) {
  const tickColor = isDark ? '#a79ec0' : '#766d83';
  const gridColor = isDark ? 'rgba(182, 160, 232, 0.12)' : 'rgba(119, 97, 151, 0.1)';
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 650, easing: 'easeOutQuart' },
    plugins: {
      legend: {
        labels: {
          usePointStyle: true,
          color: tickColor,
          padding: 18,
          font: { family: 'DM Sans', size: 11 }
        }
      },
      tooltip: {
        backgroundColor: isDark ? 'rgba(20, 17, 32, 0.94)' : 'rgba(48, 40, 62, 0.94)',
        padding: 10,
        cornerRadius: 10,
        callbacks: {
          label: context => `${context.dataset.label || context.label}: ${formatMoney(context.raw, currency)}`
        }
      }
    },
    scales: {
      x: { grid: { color: gridColor }, ticks: { color: tickColor } },
      y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: tickColor } }
    }
  };
}

function downloadCsv(rows, currency) {
  const header = ['Name', 'Type', 'Category', 'Date', `Amount (${currency})`, 'Note'];
  const escape = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const lines = [
    header.map(escape).join(','),
    ...rows.map(tx =>
      [tx.name, tx.type, tx.category, dateInputValue(new Date(tx.date)), tx.amount, tx.note || '']
        .map(escape)
        .join(',')
    )
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `spendwise-ledger-${dateInputValue()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [demoMode, setDemoMode] = useState(() => localStorage.getItem(DEMO_MODE_KEY) === 'true');
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [view, setView] = useState('dashboard');
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)) && localStorage.getItem(DEMO_MODE_KEY) !== 'true');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [transactionModal, setTransactionModal] = useState(false);
  const [budgetModal, setBudgetModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [transactionForm, setTransactionForm] = useState({
    name: '',
    amount: '',
    date: dateInputValue(),
    category: 'Food & Dining',
    note: '',
    type: 'expense'
  });
  const [budgetInput, setBudgetInput] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#0e0b16' : '#fbf8ff');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const notify = useCallback(message => {
    setToast('');
    window.requestAnimationFrame(() => setToast(message));
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const launchDemo = useCallback(() => {
    const state = loadDemoState();
    localStorage.setItem(DEMO_MODE_KEY, 'true');
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setDemoMode(true);
    setUser(state.user);
    setTransactions(state.transactions);
    setView('dashboard');
    setError('');
    setLoading(false);
    notify('Interactive Demo Sandbox activated.');
  }, [notify]);

  const resetDemo = useCallback(() => {
    const fresh = createInitialDemoState();
    saveDemoState(fresh);
    setUser(fresh.user);
    setTransactions(fresh.transactions);
    notify('Demo ledger restored to initial executive snapshot.');
  }, [notify]);

  const authenticate = useCallback((authToken, account) => {
    localStorage.removeItem(DEMO_MODE_KEY);
    localStorage.setItem(TOKEN_KEY, authToken);
    setDemoMode(false);
    setToken(authToken);
    setUser(account);
    setLoading(true);
    setError('');
  }, []);

  useEffect(() => {
    if (demoMode) {
      const state = loadDemoState();
      setUser(state.user);
      setTransactions(state.transactions);
      setLoading(false);
      return;
    }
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
        if (
          loadError.message !== 'Your session has expired. Please sign in again.' &&
          loadError.message !== 'Please sign in to continue.'
        ) {
          setError(loadError.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, demoMode]);

  const currency = user?.currency || 'INR';

  const sortedTransactions = useMemo(
    () =>
      [...transactions].sort(
        (a, b) => new Date(b.date) - new Date(a.date) || new Date(b.createdAt) - new Date(a.createdAt)
      ),
    [transactions]
  );

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sortedTransactions.filter(transaction => {
      if (typeFilter !== 'all' && transaction.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && transaction.category !== categoryFilter) return false;
      if (!query) return true;
      return [transaction.name, transaction.category, transaction.type, transaction.note]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [search, typeFilter, categoryFilter, sortedTransactions]);

  const income = useMemo(
    () => transactions.filter(item => item.type === 'income').reduce((sum, item) => sum + item.amount, 0),
    [transactions]
  );
  const expenses = useMemo(
    () => transactions.filter(item => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0),
    [transactions]
  );

  const currentMonthExpenses = useMemo(() => {
    const now = new Date();
    return transactions
      .filter(item => {
        const date = new Date(item.date);
        return item.type === 'expense' && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      })
      .reduce((sum, item) => sum + item.amount, 0);
  }, [transactions]);

  const budget = Number(user?.monthlyBudget) || 15000;
  const budgetPercent = budget ? Math.round((currentMonthExpenses / budget) * 100) : 0;
  const remainingBudget = budget - currentMonthExpenses;
  const savingsRate = income > 0 ? Math.max(0, Math.round(((income - expenses) / income) * 100)) : 0;

  const daysLeftInMonth = useMemo(() => {
    const now = new Date();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return Math.max(1, endOfMonth.getDate() - now.getDate() + 1);
  }, []);

  const analytics = useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      return {
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: date.toLocaleDateString('en-IN', { month: 'short' }),
        income: 0,
        expense: 0
      };
    });
    const monthMap = new Map(months.map(month => [month.key, month]));
    const categoryTotals = {};
    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      const month = monthMap.get(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
      if (!month) return;
      month[transaction.type] += transaction.amount;
      if (transaction.type === 'expense') {
        categoryTotals[transaction.category] = (categoryTotals[transaction.category] || 0) + transaction.amount;
      }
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
      const payload = { ...transactionForm, amount: Number(transactionForm.amount) };
      if (demoMode) {
        const created = {
          _id: `demo-tx-${Date.now()}`,
          name: payload.name.trim(),
          amount: payload.amount,
          type: payload.type,
          date: new Date(payload.date).toISOString(),
          category: payload.category,
          note: payload.note.trim(),
          createdAt: new Date().toISOString()
        };
        const nextTransactions = [created, ...transactions];
        setTransactions(nextTransactions);
        saveDemoState({ user, transactions: nextTransactions });
      } else {
        const result = await apiRequest('/transactions', token, {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        setTransactions(current => [result.transaction, ...current]);
      }
      setTransactionModal(false);
      setTransactionForm({ name: '', amount: '', date: dateInputValue(), category: 'Food & Dining', note: '', type: 'expense' });
      notify('Transaction recorded.');
    } catch (saveError) {
      notify(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDeleteTransaction() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    try {
      if (demoMode) {
        const nextTransactions = transactions.filter(item => item._id !== target._id);
        setTransactions(nextTransactions);
        saveDemoState({ user, transactions: nextTransactions });
      } else {
        await apiRequest(`/transactions/${target._id}`, token, { method: 'DELETE' });
        setTransactions(current => current.filter(item => item._id !== target._id));
      }
      notify('Transaction removed.');
    } catch (deleteError) {
      notify(deleteError.message);
    }
  }

  async function saveBudget(event) {
    event.preventDefault();
    const nextBudget = Number(budgetInput);
    try {
      if (demoMode) {
        const nextUser = { ...user, monthlyBudget: nextBudget };
        setUser(nextUser);
        saveDemoState({ user: nextUser, transactions });
      } else {
        const result = await apiRequest('/auth/profile', token, {
          method: 'PATCH',
          body: JSON.stringify({ monthlyBudget: nextBudget })
        });
        setUser(result.user);
      }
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
      if (demoMode) {
        const nextUser = { ...user, ...updates };
        setUser(nextUser);
        saveDemoState({ user: nextUser, transactions });
      } else {
        const result = await apiRequest('/auth/profile', token, {
          method: 'PATCH',
          body: JSON.stringify(updates)
        });
        setUser(result.user);
      }
      notify('Profile preferences saved.');
    } catch (saveError) {
      notify(saveError.message);
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(DEMO_MODE_KEY);
    setToken(null);
    setDemoMode(false);
    setUser(null);
    setTransactions([]);
    setView('dashboard');
    setMobileNavOpen(false);
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <span className="loading-mark">S</span>
        <p>Preparing your financial intelligence…</p>
      </div>
    );
  }

  if ((!token && !demoMode) || !user) {
    return (
      <>
        <LandingShowcase
          theme={theme}
          onToggleTheme={toggleTheme}
          onLaunchDemo={launchDemo}
          onAuthenticated={authenticate}
          apiRequest={apiRequest}
          notify={notify}
        />
        {error && <Toast message={error} />}
        {toast && <Toast message={toast} />}
      </>
    );
  }

  const categoryTotals = {};
  transactions
    .filter(item => item.type === 'expense')
    .forEach(item => {
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
    });

  const categoryData = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const spendingChart = {
    labels: categoryData.length ? categoryData.map(([category]) => category) : ['No expenses'],
    datasets: [
      {
        data: categoryData.length ? categoryData.map(([, amount]) => amount) : [1],
        backgroundColor: chartColors,
        borderWidth: 0,
        hoverOffset: 8
      }
    ]
  };
  const monthlyChart = {
    labels: analytics.months.map(month => month.label),
    datasets: [
      {
        label: 'Income',
        data: analytics.months.map(month => month.income),
        borderColor: '#9478d0',
        backgroundColor: theme === 'dark' ? 'rgba(148, 120, 208, 0.22)' : 'rgba(148, 120, 208, 0.14)',
        fill: true,
        tension: 0.36,
        pointRadius: 4,
        pointHoverRadius: 6
      },
      {
        label: 'Expenses',
        data: analytics.months.map(month => month.expense),
        borderColor: '#5aa886',
        backgroundColor: theme === 'dark' ? 'rgba(90, 168, 134, 0.16)' : 'rgba(90, 168, 134, 0.12)',
        fill: true,
        tension: 0.36,
        pointRadius: 4,
        pointHoverRadius: 6
      }
    ]
  };
  const categoryChart = {
    labels: analytics.categoryEntries.map(([category]) => category),
    datasets: [
      {
        label: 'Spent',
        data: analytics.categoryEntries.map(([, amount]) => amount),
        backgroundColor: '#a58bd8',
        borderRadius: 8,
        maxBarThickness: 24
      }
    ]
  };
  const currentChartOptions = getChartOptions(currency, theme === 'dark');

  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringProgress = Math.min(100, Math.max(0, budgetPercent));
  const ringOffset = ringCircumference * (1 - ringProgress / 100);

  return (
    <div className="app-shell">
      <div
        className={`mobile-drawer-backdrop ${mobileNavOpen ? 'open' : ''}`}
        onClick={() => setMobileNavOpen(false)}
        aria-hidden={!mobileNavOpen}
      />
      <aside className={`sidebar ${mobileNavOpen ? 'drawer-open' : ''}`}>
        <div className="sidebar-brand-row">
          <Brand />
          <button
            type="button"
            className="mobile-close-nav"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
          >
            ×
          </button>
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {navItems.map(([id, icon, label]) => (
            <button
              key={id}
              type="button"
              className={`nav-item ${view === id ? 'active' : ''}`}
              onClick={() => {
                setView(id);
                setMobileNavOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="tip-icon">✦</div>
          <strong>{demoMode ? 'Interactive Sandbox' : 'Cloud Synced'}</strong>
          <p>
            {demoMode
              ? 'Changes persist locally in your browser. Reset or switch to a cloud account anytime.'
              : 'All ledger entries are encrypted in transit and scoped to your MongoDB account.'}
          </p>
        </div>
      </aside>

      <main className="main">
        {demoMode && (
          <div className="demo-banner" role="region" aria-label="Demo sandbox status">
            <div className="demo-banner-info">
              <span className="live-dot" />
              <span>
                <strong>Live Sandbox Mode</strong> · Exploring pre-loaded executive data (saved locally)
              </span>
            </div>
            <div className="demo-banner-actions">
              <button type="button" className="text-btn" onClick={resetDemo}>
                Reset Demo Data
              </button>
              <button type="button" className="ghost-btn compact-btn" onClick={logout}>
                Switch to Cloud Login
              </button>
            </div>
          </div>
        )}

        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
            >
              ☰
            </button>
            <div>
              <p className="eyebrow">EXECUTIVE PERSONAL FINANCE</p>
              <h1>{navItems.find(item => item[0] === view)?.[2]}</h1>
            </div>
          </div>

          <div className="top-actions">
            <button
              type="button"
              className="icon-pill-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
            <span className="date-pill">
              {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
            <button type="button" className="ghost-btn" onClick={logout}>
              {demoMode ? 'Exit Demo' : 'Logout'}
            </button>
            <button type="button" className="primary-btn" onClick={() => setTransactionModal(true)}>
              ＋ Add transaction
            </button>
          </div>
        </header>

        {error && (
          <div className="error-banner" role="alert">
            {error}
            <button type="button" onClick={() => setError('')} aria-label="Dismiss error">
              ×
            </button>
          </div>
        )}

        {view === 'dashboard' && (
          <section className="view-content view-enter" key="dashboard">
            <div className="welcome-row">
              <div>
                <h2>Welcome back, {user.name?.split(' ')[0] || 'Executive'}.</h2>
                <p>Real-time liquidity, savings velocity, and monthly burn at a glance.</p>
              </div>
              <div className="insight-pills">
                <span className="status-dot">Live overview</span>
                <span className="mini-tag tabular">Savings rate: {savingsRate}%</span>
              </div>
            </div>

            <div className="stats-grid">
              <StatCard
                label="Total balance"
                rawValue={income - expenses}
                currency={currency}
                note="Net liquidity (inflow − spend)"
                icon="◈"
                tone="purple"
                delay={0}
              />
              <StatCard
                label="Total income"
                rawValue={income}
                currency={currency}
                note="Cumulative inflows"
                icon="↗"
                tone="green"
                delay={60}
              />
              <StatCard
                label="Total expenses"
                rawValue={expenses}
                currency={currency}
                note="Cumulative outflows"
                icon="↘"
                tone="orange"
                delay={120}
              />
              <StatCard
                label="Monthly budget"
                rawValue={budget}
                currency={currency}
                note={
                  remainingBudget >= 0
                    ? `${formatMoney(remainingBudget, currency)} left this month`
                    : 'Monthly cap exceeded'
                }
                icon="◎"
                tone="blue"
                delay={180}
              />
            </div>

            <div className="content-grid">
              <SpotlightCard className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Spending overview</h3>
                    <p>Allocation across expense categories</p>
                  </div>
                  <span className="mini-tag">All time</span>
                </div>
                <div className="chart-wrap">
                  {categoryData.length ? (
                    <Doughnut
                      data={spendingChart}
                      options={{
                        ...currentChartOptions,
                        scales: undefined,
                        cutout: '68%',
                        plugins: {
                          ...currentChartOptions.plugins,
                          legend: {
                            position: 'right',
                            labels: currentChartOptions.plugins.legend.labels
                          }
                        }
                      }}
                    />
                  ) : (
                    <EmptyChart text="Add an expense to see your spending breakdown." />
                  )}
                </div>
              </SpotlightCard>

              <SpotlightCard className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Monthly budget</h3>
                    <p>Guardrail &amp; daily safe spend</p>
                  </div>
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => {
                      setBudgetInput(String(budget));
                      setBudgetModal(true);
                    }}
                  >
                    Edit
                  </button>
                </div>

                <div className="budget-number">
                  <strong className="tabular">{formatMoney(currentMonthExpenses, currency)}</strong>
                  <span className="tabular">{budgetPercent}% used</span>
                </div>
                <div className="progress-track shimmer-track">
                  <div
                    className={`progress-fill shimmer-fill ${budgetPercent > 100 ? 'over-budget' : ''}`}
                    style={{ width: `${Math.min(100, Math.max(0, budgetPercent))}%` }}
                  />
                </div>
                <div className="budget-foot">
                  <span>Spent this month</span>
                  <strong className="tabular">{formatMoney(currentMonthExpenses, currency)}</strong>
                </div>
                <div className="budget-foot">
                  <span>Safe daily allowance ({daysLeftInMonth}d left)</span>
                  <strong className="tabular">{formatMoney(Math.max(0, remainingBudget) / daysLeftInMonth, currency)}/day</strong>
                </div>
                <div className="budget-message">
                  {remainingBudget < 0
                    ? 'You have exceeded your monthly cap. Review discretionary categories below.'
                    : budgetPercent >= 80
                      ? 'Approaching your monthly ceiling — pace daily spend carefully.'
                      : 'Healthy runway. Your current burn rate is well within target.'}
                </div>
              </SpotlightCard>
            </div>

            <SpotlightCard className="panel transactions-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent transactions</h3>
                  <p>Latest verified ledger movements</p>
                </div>
                <button type="button" className="text-btn" onClick={() => setView('transactions')}>
                  View all →
                </button>
              </div>
              <TransactionTable
                items={sortedTransactions.slice(0, 6)}
                currency={currency}
                onDeleteRequest={setDeleteTarget}
                emptyText="No transactions yet. Add your first one to get started."
              />
            </SpotlightCard>
          </section>
        )}

        {view === 'transactions' && (
          <section className="view-content view-enter" key="transactions">
            <div className="section-intro">
              <div>
                <h2>All transactions</h2>
                <p>Search, filter by category or flow type, and export CSV audit logs.</p>
              </div>
              <div className="tx-toolbar">
                <input
                  className="search-input"
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search name, note, category…"
                  aria-label="Search transactions"
                />
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => {
                    downloadCsv(filteredTransactions, currency);
                    notify(`Exported ${filteredTransactions.length} transactions to CSV.`);
                  }}
                  disabled={!filteredTransactions.length}
                >
                  ⇩ Export CSV
                </button>
              </div>
            </div>

            <div className="filter-bar">
              <div className="filter-pills" role="group" aria-label="Filter by transaction type">
                {[
                  ['all', 'All'],
                  ['income', 'Income'],
                  ['expense', 'Expenses']
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={`filter-pill ${typeFilter === value ? 'active' : ''}`}
                    onClick={() => setTypeFilter(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <select
                className="filter-select"
                value={categoryFilter}
                onChange={event => setCategoryFilter(event.target.value)}
                aria-label="Filter by category"
              >
                <option value="all">All categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <SpotlightCard className="panel transactions-panel">
              <TransactionTable
                items={filteredTransactions}
                currency={currency}
                onDeleteRequest={setDeleteTarget}
                emptyText="No transactions match the current filter."
              />
            </SpotlightCard>
          </section>
        )}

        {view === 'analytics' && (
          <section className="view-content view-enter" key="analytics">
            <div className="section-intro">
              <div>
                <h2>Financial analytics</h2>
                <p>Six-month cash flow velocity, net retention, and category concentration.</p>
              </div>
            </div>

            <div className="stats-grid analytics-stats">
              <StatCard
                label="Income · 6 months"
                rawValue={analytics.income}
                currency={currency}
                note="Recorded inflows"
                icon="↗"
                tone="green"
                delay={0}
              />
              <StatCard
                label="Expenses · 6 months"
                rawValue={analytics.expense}
                currency={currency}
                note="Recorded outflows"
                icon="↘"
                tone="orange"
                delay={60}
              />
              <StatCard
                label="Net cash flow"
                rawValue={analytics.income - analytics.expense}
                currency={currency}
                note="6-month retained surplus"
                icon="⇄"
                tone="blue"
                delay={120}
              />
              <StatCard
                label="Top expense category"
                textValue={analytics.categoryEntries[0]?.[0] || '—'}
                currency={currency}
                note={
                  analytics.categoryEntries[0]
                    ? formatMoney(analytics.categoryEntries[0][1], currency)
                    : 'By total amount spent'
                }
                icon="★"
                tone="purple"
                delay={180}
              />
            </div>

            <div className="analytics-grid">
              <SpotlightCard className="panel analytics-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Monthly cash flow</h3>
                    <p>Income vs. expenses across the last six months</p>
                  </div>
                  <span className="mini-tag">Last 6 months</span>
                </div>
                <div className="analytics-chart-wrap">
                  {transactions.length ? (
                    <Line data={monthlyChart} options={currentChartOptions} />
                  ) : (
                    <EmptyChart text="Add transactions to see your monthly cash flow." />
                  )}
                </div>
              </SpotlightCard>

              <SpotlightCard className="panel analytics-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Spending by category</h3>
                    <p>Six-month expense ranking</p>
                  </div>
                </div>
                <div className="analytics-chart-wrap">
                  {analytics.categoryEntries.length ? (
                    <Bar
                      data={categoryChart}
                      options={{
                        ...currentChartOptions,
                        indexAxis: 'y',
                        plugins: { ...currentChartOptions.plugins, legend: { display: false } }
                      }}
                    />
                  ) : (
                    <EmptyChart text="Add expenses to see your category breakdown." />
                  )}
                </div>
              </SpotlightCard>
            </div>
          </section>
        )}

        {view === 'budgets' && (
          <section className="view-content view-enter" key="budgets">
            <div className="section-intro">
              <div>
                <h2>Budget planner</h2>
                <p>Precision monthly allocation with animated utilization telemetry.</p>
              </div>
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  setBudgetInput(String(budget));
                  setBudgetModal(true);
                }}
              >
                ✎ Set monthly budget
              </button>
            </div>

            <SpotlightCard className="panel budget-large">
              <div className="budget-large-top">
                <div>
                  <span className="eyebrow">YOUR MONTHLY PLAN</span>
                  <h2 className="tabular">{formatMoney(budget, currency)}</h2>
                  <p>Monthly operating limit · {daysLeftInMonth} days remaining in cycle</p>
                </div>

                <div className="svg-ring-wrap" aria-label={`${budgetPercent}% of budget used`}>
                  <svg className="svg-ring" viewBox="0 0 112 112">
                    <circle className="svg-ring-bg" cx="56" cy="56" r={ringRadius} />
                    <circle
                      className={`svg-ring-fg ${budgetPercent > 100 ? 'over-budget' : ''}`}
                      cx="56"
                      cy="56"
                      r={ringRadius}
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className="svg-ring-label">
                    <span className="tabular">{budgetPercent}%</span>
                    <small>used</small>
                  </div>
                </div>
              </div>

              <div className="progress-track large shimmer-track">
                <div
                  className={`progress-fill shimmer-fill ${budgetPercent > 100 ? 'over-budget' : ''}`}
                  style={{ width: `${Math.min(100, Math.max(0, budgetPercent))}%` }}
                />
              </div>

              <div className="budget-summary">
                <div>
                  <span className="legend-dot purple-dot" />
                  <span>Spent</span>
                  <strong className="tabular">{formatMoney(currentMonthExpenses, currency)}</strong>
                </div>
                <div>
                  <span className="legend-dot green-dot" />
                  <span>Remaining</span>
                  <strong className="tabular">{formatMoney(Math.max(0, remainingBudget), currency)}</strong>
                </div>
              </div>

              <p className="budget-advice">
                {remainingBudget < 0
                  ? 'Your expenses have exceeded your monthly plan. Review high-impact categories or adjust your target.'
                  : `You have ${formatMoney(Math.max(0, remainingBudget), currency)} left (${formatMoney(Math.max(0, remainingBudget) / daysLeftInMonth, currency)}/day safe spend).`}
              </p>
            </SpotlightCard>
          </section>
        )}

        {view === 'profile' && (
          <section className="view-content view-enter" key="profile">
            <div className="section-intro">
              <div>
                <h2>Profile &amp; preferences</h2>
                <p>Configure currency locale, financial targets, and account identity.</p>
              </div>
            </div>

            <SpotlightCard className="panel profile-panel">
              <div className="profile-header">
                <div className="profile-badge">{initials(user.name)}</div>
                <div>
                  <p className="eyebrow">{demoMode ? 'SANDBOX PROFILE' : 'ACCOUNT HOLDER'}</p>
                  <h3>{user.name}</h3>
                </div>
              </div>

              <form className="profile-form" onSubmit={saveProfile}>
                <div className="profile-grid">
                  <label>
                    Full name
                    <input name="name" defaultValue={user.name} required minLength="2" maxLength="40" />
                  </label>
                  <label>
                    Email
                    <input type="email" value={user.email} disabled />
                  </label>
                  <label>
                    Phone
                    <input name="phone" defaultValue={user.phone} maxLength="20" placeholder="+91 98765 43210" />
                  </label>
                  <label>
                    City
                    <input name="city" defaultValue={user.city} maxLength="40" placeholder="Bengaluru" />
                  </label>
                  <label>
                    Occupation
                    <input name="occupation" defaultValue={user.occupation} maxLength="40" placeholder="Staff Software Engineer" />
                  </label>
                  <label>
                    Currency
                    <select name="currency" defaultValue={user.currency}>
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </label>
                  <label className="full-span">
                    Monthly goal
                    <input name="goal" defaultValue={user.goal} maxLength="120" placeholder="Build 12-month liquidity runway" />
                  </label>
                  <label className="full-span">
                    About me
                    <textarea
                      name="about"
                      defaultValue={user.about}
                      rows="3"
                      maxLength="160"
                      placeholder="Short financial focus or life goal"
                    />
                  </label>
                </div>

                <div className="profile-actions">
                  <button className="primary-btn">Save changes</button>
                  <button className="ghost-btn" type="button" onClick={logout}>
                    {demoMode ? 'Exit Demo' : 'Logout'}
                  </button>
                </div>
              </form>

              <div className="profile-meta">
                <div>
                  <span>Member since</span>
                  <strong>
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
                      : '—'}
                  </strong>
                </div>
                <div>
                  <span>Environment</span>
                  <strong>{demoMode ? 'Interactive Sandbox' : 'MongoDB Cloud'}</strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong>Active</strong>
                </div>
              </div>
            </SpotlightCard>
          </section>
        )}

        <footer>
          SpendWise <span>•</span> Executive financial intelligence
        </footer>
      </main>

      {transactionModal && (
        <Modal title="Add transaction" eyebrow="MONEY MOVEMENT" onClose={() => setTransactionModal(false)}>
          <form className="form-stack" onSubmit={saveTransaction}>
            <div className="type-toggle">
              {['expense', 'income'].map(type => (
                <button
                  type="button"
                  key={type}
                  className={`type-choice ${transactionForm.type === type ? 'selected' : ''}`}
                  onClick={() =>
                    setTransactionForm({
                      ...transactionForm,
                      type,
                      category: type === 'income' ? 'Salary' : 'Food & Dining'
                    })
                  }
                >
                  {type === 'income' ? 'Income' : 'Expense'}
                </button>
              ))}
            </div>
            <label>
              Transaction name
              <input
                value={transactionForm.name}
                onChange={event => setTransactionForm({ ...transactionForm, name: event.target.value })}
                required
                maxLength="70"
                placeholder="e.g. Groceries, Consulting Retainer"
              />
            </label>
            <div className="form-row">
              <label>
                Amount ({currency})
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={transactionForm.amount}
                  onChange={event => setTransactionForm({ ...transactionForm, amount: event.target.value })}
                  required
                  placeholder="0.00"
                />
              </label>
              <label>
                Date
                <input
                  type="date"
                  value={transactionForm.date}
                  onChange={event => setTransactionForm({ ...transactionForm, date: event.target.value })}
                  required
                />
              </label>
            </div>
            <label>
              Category
              <select
                value={transactionForm.category}
                onChange={event => setTransactionForm({ ...transactionForm, category: event.target.value })}
              >
                {categories.map(category => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label>
              Note <span className="optional">(optional)</span>
              <input
                value={transactionForm.note}
                onChange={event => setTransactionForm({ ...transactionForm, note: event.target.value })}
                maxLength="120"
                placeholder="Add a short note"
              />
            </label>
            <button className="primary-btn full-btn" disabled={saving}>
              {saving ? 'Saving…' : 'Save transaction'}
            </button>
          </form>
        </Modal>
      )}

      {budgetModal && (
        <Modal title="Monthly budget" eyebrow="PLAN AHEAD" onClose={() => setBudgetModal(false)}>
          <form className="form-stack" onSubmit={saveBudget}>
            <p className="modal-help">Set your monthly spending ceiling to track daily safe spend.</p>
            <label>
              Budget amount ({currency})
              <input
                type="number"
                min="1"
                step="1"
                value={budgetInput}
                onChange={event => setBudgetInput(event.target.value)}
                required
              />
            </label>
            <button className="primary-btn full-btn">Save budget</button>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal title="Delete transaction?" eyebrow="CONFIRM REMOVAL" onClose={() => setDeleteTarget(null)}>
          <div className="form-stack">
            <p className="modal-help">
              Remove <strong>{deleteTarget.name}</strong> ({formatMoney(deleteTarget.amount, currency)}) from your ledger?
            </p>
            <div className="confirm-actions">
              <button type="button" className="ghost-btn" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button type="button" className="danger-btn" onClick={confirmDeleteTransaction}>
                Delete transaction
              </button>
            </div>
          </div>
        </Modal>
      )}

      {toast && <Toast message={toast} />}
    </div>
  );
}

function EmptyChart({ text }) {
  return (
    <div className="empty-chart">
      <div className="empty-symbol">✦</div>
      {text}
    </div>
  );
}
