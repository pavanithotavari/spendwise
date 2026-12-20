function daysAgoIso(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
}

function monthOffsetIso(monthsAgo, day = 12) {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day);
  return date.toISOString();
}

export const DEMO_STORAGE_KEY = 'spendwise_demo_state_v1';

export function createInitialDemoState() {
  return {
    user: {
      id: 'demo-executive-01',
      name: 'Aarav Mehta',
      email: 'aarav.mehta@spendwise.demo',
      phone: '+91 98450 11223',
      city: 'Bengaluru',
      occupation: 'Staff Software Engineer',
      currency: 'INR',
      goal: 'Build 12-month liquidity runway & optimize equity savings',
      about: 'Tracking compensation, recurring cloud/productivity subscriptions, and monthly burn with executive discipline.',
      monthlyBudget: 85000,
      createdAt: monthOffsetIso(6, 1)
    },
    transactions: [
      {
        _id: 'demo-tx-1',
        name: 'Monthly Base Compensation',
        amount: 215000,
        type: 'income',
        date: daysAgoIso(2),
        category: 'Salary',
        note: 'Direct payroll deposit',
        createdAt: daysAgoIso(2)
      },
      {
        _id: 'demo-tx-2',
        name: 'AWS & Cloud Lab Credits',
        amount: 6400,
        type: 'expense',
        date: daysAgoIso(3),
        category: 'Education',
        note: 'Distributed systems sandbox',
        createdAt: daysAgoIso(3)
      },
      {
        _id: 'demo-tx-3',
        name: 'Organic Grocers & Dining',
        amount: 11850,
        type: 'expense',
        date: daysAgoIso(4),
        category: 'Food & Dining',
        note: 'Weekly household provisioning',
        createdAt: daysAgoIso(4)
      },
      {
        _id: 'demo-tx-4',
        name: 'Advisory & Architecture Consulting',
        amount: 38000,
        type: 'income',
        date: daysAgoIso(7),
        category: 'Freelance',
        note: 'FinTech scalability review',
        createdAt: daysAgoIso(7)
      },
      {
        _id: 'demo-tx-5',
        name: 'Fiber Internet & Power Utility',
        amount: 4950,
        type: 'expense',
        date: daysAgoIso(9),
        category: 'Bills & Utilities',
        note: 'Gigabit home office + BESCOM',
        createdAt: daysAgoIso(9)
      },
      {
        _id: 'demo-tx-6',
        name: 'Airport Transit & EV Charging',
        amount: 5400,
        type: 'expense',
        date: daysAgoIso(11),
        category: 'Transport',
        note: 'Monthly commute pass',
        createdAt: daysAgoIso(11)
      },
      {
        _id: 'demo-tx-7',
        name: 'Executive Health Checkup',
        amount: 7200,
        type: 'expense',
        date: daysAgoIso(14),
        category: 'Health',
        note: 'Annual preventive diagnostics',
        createdAt: daysAgoIso(14)
      },
      {
        _id: 'demo-tx-8',
        name: 'Ergonomic Desk & Monitor Arm',
        amount: 14500,
        type: 'expense',
        date: daysAgoIso(17),
        category: 'Shopping',
        note: 'Home workstation upgrade',
        createdAt: daysAgoIso(17)
      },
      {
        _id: 'demo-tx-9',
        name: 'Salary Deposit',
        amount: 215000,
        type: 'income',
        date: monthOffsetIso(1, 1),
        category: 'Salary',
        note: 'Payroll cycle',
        createdAt: monthOffsetIso(1, 1)
      },
      {
        _id: 'demo-tx-10',
        name: 'Dining & Team Offsite',
        amount: 18900,
        type: 'expense',
        date: monthOffsetIso(1, 14),
        category: 'Food & Dining',
        note: 'Hospitality & coffee',
        createdAt: monthOffsetIso(1, 14)
      },
      {
        _id: 'demo-tx-11',
        name: 'Utilities & SaaS Suite',
        amount: 12400,
        type: 'expense',
        date: monthOffsetIso(1, 19),
        category: 'Bills & Utilities',
        note: 'Recurring workspace bills',
        createdAt: monthOffsetIso(1, 19)
      },
      {
        _id: 'demo-tx-12',
        name: 'Salary Deposit',
        amount: 205000,
        type: 'income',
        date: monthOffsetIso(2, 1),
        category: 'Salary',
        note: 'Payroll cycle',
        createdAt: monthOffsetIso(2, 1)
      },
      {
        _id: 'demo-tx-13',
        name: 'Domestic Flight & Cab',
        amount: 24600,
        type: 'expense',
        date: monthOffsetIso(2, 16),
        category: 'Transport',
        note: 'Conference travel',
        createdAt: monthOffsetIso(2, 16)
      },
      {
        _id: 'demo-tx-14',
        name: 'Salary & Quarterly Bonus',
        amount: 265000,
        type: 'income',
        date: monthOffsetIso(3, 2),
        category: 'Salary',
        note: 'Base + performance bonus',
        createdAt: monthOffsetIso(3, 2)
      },
      {
        _id: 'demo-tx-15',
        name: 'Noise-Cancelling Headphones',
        amount: 28900,
        type: 'expense',
        date: monthOffsetIso(3, 18),
        category: 'Shopping',
        note: 'Travel & deep work gear',
        createdAt: monthOffsetIso(3, 18)
      },
      {
        _id: 'demo-tx-16',
        name: 'Salary Deposit',
        amount: 205000,
        type: 'income',
        date: monthOffsetIso(4, 1),
        category: 'Salary',
        note: 'Payroll cycle',
        createdAt: monthOffsetIso(4, 1)
      },
      {
        _id: 'demo-tx-17',
        name: 'Concerts & Weekend Cinema',
        amount: 9800,
        type: 'expense',
        date: monthOffsetIso(4, 21),
        category: 'Entertainment',
        note: 'Leisure & culture',
        createdAt: monthOffsetIso(4, 21)
      },
      {
        _id: 'demo-tx-18',
        name: 'Salary Deposit',
        amount: 198000,
        type: 'income',
        date: monthOffsetIso(5, 1),
        category: 'Salary',
        note: 'Payroll cycle',
        createdAt: monthOffsetIso(5, 1)
      },
      {
        _id: 'demo-tx-19',
        name: 'System Design Certification',
        amount: 19500,
        type: 'expense',
        date: monthOffsetIso(5, 15),
        category: 'Education',
        note: 'Annual learning stipend',
        createdAt: monthOffsetIso(5, 15)
      }
    ]
  };
}

export function loadDemoState() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      const initial = createInitialDemoState();
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (parsed?.user && Array.isArray(parsed?.transactions)) return parsed;
  } catch {
    // Fall back to fresh state if storage is corrupted or unavailable
  }
  const initial = createInitialDemoState();
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // Ignore storage quota errors
  }
  return initial;
}

export function saveDemoState(state) {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
