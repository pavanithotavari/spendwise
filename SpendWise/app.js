const USERS_KEY = 'spendwise_users_v1';
const ACTIVE_USER_KEY = 'spendwise_active_user_v1';
const DEFAULT_USER = {
  name: 'Demo User',
  email: 'demo@spendwise.com',
  password: 'spendwise123',
  phone: '+91 98765 43210',
  city: 'Bengaluru',
  occupation: 'Product Designer',
  currency: 'INR',
  goal: '25000',
  about: 'Building better habits and tracking every rupee with intention.',
  createdAt: Date.now()
};
let transactions = [];
let monthlyBudget = 15000;
let selectedType = 'expense';
let chart = null;
let analyticsTrendChart = null;
let analyticsCategoryChart = null;

const $ = id => document.getElementById(id);
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value || 0);
const icons = {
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

function safeUserKey(email) {
  return String(email || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
}

function normalizeUser(user) {
  if (!user || !user.email) return user;
  return {
    name: user.name || 'User',
    email: String(user.email).trim().toLowerCase(),
    password: user.password || '',
    phone: user.phone || '',
    city: user.city || '',
    occupation: user.occupation || '',
    currency: user.currency || 'INR',
    goal: user.goal || '',
    about: user.about || '',
    createdAt: user.createdAt || Date.now()
  };
}

function getUsers() {
  let users = [];
  try {
    users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    users = [];
  }

  users = users.map(normalizeUser).filter(Boolean);

  if (!users.length) {
    users = [normalizeUser(DEFAULT_USER)];
    saveUsers(users);
  }

  return users;
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users.map(normalizeUser)));
}

function getCurrentUser() {
  try {
    return normalizeUser(JSON.parse(localStorage.getItem(ACTIVE_USER_KEY)));
  } catch {
    return null;
  }
}

function setCurrentUser(user) {
  localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(normalizeUser(user)));
}

function clearCurrentUser() {
  localStorage.removeItem(ACTIVE_USER_KEY);
}

function userStorageKey(suffix) {
  const user = getCurrentUser();
  if (!user || !user.email) return null;
  return `spendwise_${suffix}_${safeUserKey(user.email)}`;
}

function loadTransactions() {
  const key = userStorageKey('transactions');
  if (!key) return [];
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function loadMonthlyBudget() {
  const key = userStorageKey('budget');
  if (!key) return 15000;
  return Number(localStorage.getItem(key)) || 15000;
}

function save() {
  const keyTx = userStorageKey('transactions');
  const keyBudget = userStorageKey('budget');
  if (!keyTx || !keyBudget) return;
  localStorage.setItem(keyTx, JSON.stringify(transactions));
  localStorage.setItem(keyBudget, String(monthlyBudget));
}

function total(type) {
  return transactions.filter(t => t.type === type).reduce((sum, t) => sum + t.amount, 0);
}

function expensesThisMonth() {
  const now = new Date();
  return transactions.filter(t => t.type === 'expense' && new Date(t.date + 'T12:00:00').getMonth() === now.getMonth() && new Date(t.date + 'T12:00:00').getFullYear() === now.getFullYear()).reduce((sum, t) => sum + t.amount, 0);
}

function dateLabel(date) {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function safe(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderRows(target, items, emptyId) {
  const tbody = $(target);
  const empty = $(emptyId);
  tbody.innerHTML = '';
  items.forEach(t => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><div class="transaction-name"><span class="tx-icon">${icons[t.category] || '◈'}</span><div>${safe(t.name)}${t.note ? `<div class="tx-sub">${safe(t.note)}</div>` : ''}</div></div></td><td><span class="category-pill">${safe(t.category)}</span></td><td>${dateLabel(t.date)}</td><td class="${t.type === 'income' ? 'type-income' : 'type-expense'}">${t.type === 'income' ? 'Income' : 'Expense'}</td><td class="right ${t.type === 'income' ? 'type-income' : 'type-expense'}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td><td><button class="delete-btn" data-delete="${t.id}" title="Delete transaction" aria-label="Delete transaction">×</button></td>`;
    tbody.appendChild(tr);
  });
  empty.style.display = items.length ? 'none' : 'block';
}

function renderChart() {
  const expenses = transactions.filter(t => t.type === 'expense');
  const totals = {};
  expenses.forEach(t => totals[t.category] = (totals[t.category] || 0) + t.amount);
  const labels = Object.keys(totals);
  $('chart-empty').style.display = labels.length ? 'none' : 'flex';

  if (chart) chart.destroy();
  chart = new Chart($('spending-chart'), {
    type: 'doughnut',
    data: {
      labels: labels.length ? labels : ['No expenses'],
      datasets: [{
        data: labels.length ? labels.map(k => totals[k]) : [1],
        backgroundColor: ['#9478d0', '#b49add', '#c5a7df', '#d7bddf', '#e0cbe8', '#a58bd8', '#8065b7', '#c7b8df', '#d9c9ed', '#b8a6d5'],
        borderWidth: 0,
        hoverOffset: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 7,
            boxHeight: 7,
            padding: 13,
            color: '#766d83',
            font: { family: 'DM Sans', size: 10 }
          }
        },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.label}: ${money(ctx.raw)}`
          }
        }
      }
    }
  });
}

function renderBudget() {
  const spent = expensesThisMonth();
  const remaining = monthlyBudget - spent;
  const pct = monthlyBudget ? Math.round((spent / monthlyBudget) * 100) : 0;
  const visual = Math.min(100, Math.max(0, pct));

  $('budget-total').textContent = money(monthlyBudget);
  $('budget-used').textContent = money(spent);
  $('budget-percent').textContent = `${pct}% used`;
  $('budget-progress').style.width = visual + '%';
  $('budget-progress-2').style.width = visual + '%';
  $('budget-spent').textContent = money(spent);
  $('budget-remaining').textContent = money(Math.max(0, remaining));
  $('budget-caption').textContent = remaining >= 0 ? `${money(remaining)} left this month` : 'Budget exceeded';
  $('budget-message').textContent = remaining < 0 ? 'You’ve gone over budget. Review your recent expenses.' : pct >= 80 ? 'You’re getting close to your monthly limit.' : pct === 0 ? 'You’re off to a fresh start. Keep it going!' : 'Nice progress! Keep tracking your spending.';
  $('budget-page-total').textContent = money(monthlyBudget);
  $('budget-page-spent').textContent = money(spent);
  $('budget-page-remaining').textContent = money(Math.max(0, remaining));
  $('ring-percent').textContent = pct + '%';
  $('budget-ring').style.borderColor = pct > 100 ? '#f1a0a0' : '#eeeaff';
  $('budget-advice').textContent = remaining < 0 ? 'Your expenses are above your budget. Consider reviewing categories and adjusting your plan.' : pct >= 80 ? 'You have used most of your budget. Check upcoming costs before spending more.' : 'You have ' + money(Math.max(0, remaining)) + ' left in this month’s plan. Keep logging transactions to stay on track.';
}

function render() {
  const inc = total('income');
  const exp = total('expense');
  $('income').textContent = money(inc);
  $('expenses').textContent = money(exp);
  $('balance').textContent = money(inc - exp);
  renderBudget();

  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  renderRows('recent-list', sorted.slice(0, 5), 'recent-empty');
  renderAllRows();
  renderChart();
  if (!$('analytics-view').classList.contains('hidden')) renderAnalytics();
}

function renderAnalytics() {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return {
      key,
      label: date.toLocaleDateString('en-IN', { month: 'short' }),
      income: 0,
      expense: 0
    };
  });
  const monthlyTotals = new Map(months.map(month => [month.key, month]));
  const categoryTotals = {};

  transactions.forEach(transaction => {
    const month = monthlyTotals.get(transaction.date.slice(0, 7));
    if (!month) return;
    month[transaction.type] += transaction.amount;
    if (transaction.type === 'expense') {
      categoryTotals[transaction.category] = (categoryTotals[transaction.category] || 0) + transaction.amount;
    }
  });

  const income = months.reduce((sum, month) => sum + month.income, 0);
  const expenses = months.reduce((sum, month) => sum + month.expense, 0);
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  $('analytics-income').textContent = money(income);
  $('analytics-expenses').textContent = money(expenses);
  $('analytics-net').textContent = money(income - expenses);
  $('analytics-top-category').textContent = topCategory ? topCategory[0] : '—';
  $('analytics-top-category').title = topCategory ? money(topCategory[1]) : '';

  if (analyticsTrendChart) analyticsTrendChart.destroy();
  const hasTransactions = months.some(month => month.income || month.expense);
  $('analytics-trend-empty').style.display = hasTransactions ? 'none' : 'flex';
  analyticsTrendChart = hasTransactions ? new Chart($('analytics-trend-chart'), {
    type: 'line',
    data: {
      labels: months.map(month => month.label),
      datasets: [
        {
          label: 'Income',
          data: months.map(month => month.income),
          borderColor: '#9478d0',
          backgroundColor: 'rgba(148, 120, 208, 0.12)',
          fill: true,
          tension: 0.35
        },
        {
          label: 'Expenses',
          data: months.map(month => month.expense),
          borderColor: '#c5a7df',
          backgroundColor: 'rgba(197, 167, 223, 0.14)',
          fill: true,
          tension: 0.35
        }
      ]
    },
    options: analyticsChartOptions()
  }) : null;

  if (analyticsCategoryChart) analyticsCategoryChart.destroy();
  const categories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  $('analytics-category-empty').style.display = categories.length ? 'none' : 'flex';
  analyticsCategoryChart = categories.length ? new Chart($('analytics-category-chart'), {
    type: 'bar',
    data: {
      labels: categories.map(([category]) => category),
      datasets: [{
        label: 'Spent',
        data: categories.map(([, amount]) => amount),
        backgroundColor: '#a58bd8',
        borderRadius: 7,
        maxBarThickness: 24
      }]
    },
    options: {
      ...analyticsChartOptions(),
      indexAxis: 'y',
      plugins: {
        ...analyticsChartOptions().plugins,
        legend: { display: false }
      }
    }
  }) : null;
}

function analyticsChartOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          color: '#766d83',
          padding: 18,
          font: { family: 'Plus Jakarta Sans', size: 11 }
        }
      },
      tooltip: {
        callbacks: {
          label: context => `${context.dataset.label}: ${money(context.raw)}`
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(119, 97, 151, 0.1)' },
        ticks: { color: '#766d83' }
      },
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(119, 97, 151, 0.1)' },
        ticks: { color: '#766d83' }
      }
    }
  };
}

function renderAllRows() {
  const query = ($('search-transactions')?.value || '').trim().toLowerCase();
  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt).filter(t => [t.name, t.category, t.type, t.note || ''].join(' ').toLowerCase().includes(query));
  renderRows('all-list', sorted, 'all-empty');
}

function openModal() {
  $('transaction-modal').classList.remove('hidden');
  $('tx-date').value = new Date().toLocaleDateString('en-CA');
  $('tx-name').focus();
}

function closeModal() {
  $('transaction-modal').classList.add('hidden');
}

function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2300);
}

function openBudget() {
  $('budget-input').value = monthlyBudget;
  $('budget-modal').classList.remove('hidden');
}

function switchView(view) {
  ['dashboard', 'transactions', 'analytics', 'budgets', 'profile'].forEach(v => $(v + '-view').classList.toggle('hidden', v !== view));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));

  const labels = {
    dashboard: 'Dashboard',
    transactions: 'Transactions',
    analytics: 'Analytics',
    budgets: 'Budgets',
    profile: 'Profile'
  };

  $('page-title').textContent = labels[view] || 'Dashboard';
  if (view === 'transactions') renderAllRows();
  if (view === 'analytics') renderAnalytics();
  if (view === 'profile') renderProfile();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showAuthScreen() {
  $('auth-shell').classList.remove('hidden');
  $('app-shell').classList.add('hidden');
}

function showAppScreen() {
  $('auth-shell').classList.add('hidden');
  $('app-shell').classList.remove('hidden');
}

function renderProfile() {
  const user = getCurrentUser();
  if (!user) return;

  const initials = (user.name || 'U').split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase() || 'U';
  $('profile-initials').textContent = initials;
  $('profile-name-display').textContent = user.name || 'User';
  $('profile-name').value = user.name || '';
  $('profile-email').value = user.email || '';
  $('profile-phone').value = user.phone || '';
  $('profile-city').value = user.city || '';
  $('profile-occupation').value = user.occupation || '';
  $('profile-currency').value = user.currency || 'INR';
  $('profile-goal').value = user.goal || '';
  $('profile-about').value = user.about || '';

  const created = user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—';
  $('member-since').textContent = created;
  $('member-status').textContent = user.goal ? 'Goal set' : 'Ready to track';
}

function initializeApp() {
  const user = getCurrentUser();
  if (!user) {
    showAuthScreen();
    return;
  }

  transactions = loadTransactions();
  monthlyBudget = loadMonthlyBudget();
  showAppScreen();
  document.getElementById('today').textContent = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  renderProfile();
  render();
}

function switchAuthMode(mode) {
  const isSignup = mode === 'signup';
  document.querySelectorAll('.auth-tab').forEach(btn => btn.classList.toggle('active', btn.dataset.auth === mode));
  $('auth-name-row').classList.toggle('hidden', !isSignup);
  $('auth-submit').textContent = isSignup ? 'Create account' : 'Login';
}

function handleAuthSubmit(event) {
  event.preventDefault();
  const mode = document.querySelector('.auth-tab.active')?.dataset.auth || 'login';
  const email = $('auth-email').value.trim().toLowerCase();
  const password = $('auth-password').value.trim();

  if (!email || !password || (mode === 'signup' && !$('auth-name').value.trim())) {
    toast('Please complete the form correctly.');
    return;
  }

  const users = getUsers();

  if (mode === 'signup') {
    const exists = users.some(u => u.email.toLowerCase() === email);
    if (exists) {
      toast('An account with this email already exists.');
      return;
    }

    const newUser = {
      name: $('auth-name').value.trim(),
      email,
      password,
      phone: '',
      city: '',
      occupation: '',
      currency: 'INR',
      goal: '',
      about: '',
      createdAt: Date.now()
    };

    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    initializeApp();
    toast('Account created successfully.');
    return;
  }

  const user = users.find(u => u.email.toLowerCase() === email && u.password === password);
  if (!user) {
    toast('Invalid email or password.');
    return;
  }

  setCurrentUser({
    ...user,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt || Date.now()
  });
  initializeApp();
  toast(`Welcome back, ${user.name.split(' ')[0]}!`);
}

function handleProfileSubmit(event) {
  event.preventDefault();
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const users = getUsers();
  const updatedUser = normalizeUser({
    ...currentUser,
    name: $('profile-name').value.trim(),
    email: $('profile-email').value.trim().toLowerCase(),
    phone: $('profile-phone').value.trim(),
    city: $('profile-city').value.trim(),
    occupation: $('profile-occupation').value.trim(),
    currency: $('profile-currency').value,
    goal: $('profile-goal').value.trim(),
    about: $('profile-about').value.trim()
  });

  const duplicate = users.some(u => u.email === updatedUser.email && u.email !== currentUser.email);
  if (duplicate) {
    toast('This email is already in use.');
    return;
  }

  const oldEmail = currentUser.email;
  if (oldEmail !== updatedUser.email) {
    const oldTransactionsKey = `spendwise_transactions_${safeUserKey(oldEmail)}`;
    const oldBudgetKey = `spendwise_budget_${safeUserKey(oldEmail)}`;
    const newTransactionsKey = `spendwise_transactions_${safeUserKey(updatedUser.email)}`;
    const newBudgetKey = `spendwise_budget_${safeUserKey(updatedUser.email)}`;

    const savedTransactions = localStorage.getItem(oldTransactionsKey);
    const savedBudget = localStorage.getItem(oldBudgetKey);

    if (savedTransactions) localStorage.setItem(newTransactionsKey, savedTransactions);
    if (savedBudget) localStorage.setItem(newBudgetKey, savedBudget);

    localStorage.removeItem(oldTransactionsKey);
    localStorage.removeItem(oldBudgetKey);
  }

  const existingIndex = users.findIndex(u => u.email === currentUser.email);
  if (existingIndex >= 0) {
    users.splice(existingIndex, 1, updatedUser);
  } else {
    users.push(updatedUser);
  }

  saveUsers(users);
  setCurrentUser(updatedUser);
  renderProfile();
  toast('Profile updated successfully.');
}

function handleLogout() {
  clearCurrentUser();
  $('auth-form').reset();
  switchAuthMode('login');
  showAuthScreen();
  toast('Logged out successfully.');
}

document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => switchView(b.dataset.view)));
$('open-modal').addEventListener('click', openModal);
$('empty-add').addEventListener('click', openModal);
$('close-modal').addEventListener('click', closeModal);
$('transaction-modal').addEventListener('click', e => { if (e.target === $('transaction-modal')) closeModal(); });
$('logout-btn').addEventListener('click', handleLogout);
$('profile-logout').addEventListener('click', handleLogout);
$('profile-form').addEventListener('submit', handleProfileSubmit);

document.querySelectorAll('.type-choice').forEach(b => b.addEventListener('click', () => {
  selectedType = b.dataset.type;
  document.querySelectorAll('.type-choice').forEach(x => x.classList.toggle('selected', x === b));
  $('tx-category').value = selectedType === 'income' ? 'Salary' : 'Food & Dining';
}));

$('transaction-form').addEventListener('submit', e => {
  e.preventDefault();
  const amount = Number($('tx-amount').value);
  if (!Number.isFinite(amount) || amount <= 0) {
    toast('Enter an amount greater than zero.');
    return;
  }

  transactions.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: $('tx-name').value.trim(),
    amount,
    type: selectedType,
    date: $('tx-date').value,
    category: $('tx-category').value,
    note: $('tx-note').value.trim(),
    createdAt: Date.now()
  });

  save();
  render();
  e.target.reset();
  selectedType = 'expense';
  document.querySelectorAll('.type-choice').forEach(x => x.classList.toggle('selected', x.dataset.type === 'expense'));
  closeModal();
  toast('Transaction saved successfully.');
});

document.body.addEventListener('click', e => {
  const btn = e.target.closest('[data-delete]');
  if (!btn) return;
  const id = btn.dataset.delete;
  transactions = transactions.filter(t => t.id !== id);
  save();
  render();
  toast('Transaction deleted.');
});

$('edit-budget').addEventListener('click', openBudget);
$('budget-edit-2').addEventListener('click', openBudget);
$('close-budget').addEventListener('click', () => $('budget-modal').classList.add('hidden'));
$('budget-modal').addEventListener('click', e => { if (e.target === $('budget-modal')) $('budget-modal').classList.add('hidden'); });

$('budget-form').addEventListener('submit', e => {
  e.preventDefault();
  const value = Number($('budget-input').value);
  if (!Number.isFinite(value) || value <= 0) {
    toast('Enter a valid monthly budget.');
    return;
  }
  monthlyBudget = value;
  save();
  render();
  $('budget-modal').classList.add('hidden');
  toast('Monthly budget updated.');
});

$('view-all').addEventListener('click', () => switchView('transactions'));
$('search-transactions').addEventListener('input', renderAllRows);
$('today').textContent = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

document.querySelectorAll('.auth-tab').forEach(btn => btn.addEventListener('click', () => switchAuthMode(btn.dataset.auth)));
$('auth-form').addEventListener('submit', handleAuthSubmit);

switchAuthMode('login');
initializeApp();
