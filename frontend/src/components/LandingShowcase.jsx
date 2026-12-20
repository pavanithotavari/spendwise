import React, { useMemo, useState } from 'react';
import { AnimatedNumber, Reveal, ScrollProgressBar, SpotlightCard } from './MotionPrimitives';

const previewRates = {
  INR: { symbol: '₹', factor: 1, label: 'INR · India' },
  USD: { symbol: '$', factor: 0.012, label: 'USD · Global' },
  EUR: { symbol: '€', factor: 0.011, label: 'EUR · Europe' },
  GBP: { symbol: '£', factor: 0.0095, label: 'GBP · UK' }
};

function formatPreviewMoney(amountInInr, currency) {
  const rate = previewRates[currency] || previewRates.INR;
  const converted = (Number(amountInInr) || 0) * rate.factor;
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'INR' ? 0 : 2
    }).format(converted);
  } catch {
    return `${rate.symbol}${converted.toFixed(0)}`;
  }
}

const marqueeItems = [
  'JWT Bearer Security',
  'Bcrypt Cost-12 Hashing',
  'MongoDB Atlas Indexed',
  'Express 5 REST Gateway',
  'Chart.js 4 Telemetry',
  'React 19 Concurrent UI',
  '60fps GPU Transitions',
  'Multi-Currency Intl Engine',
  'Zero-Friction Live Sandbox',
  'Instant CSV Audit Export'
];

export default function LandingShowcase({
  theme,
  onToggleTheme,
  onLaunchDemo,
  onAuthenticated,
  apiRequest,
  notify
}) {
  const [previewCurrency, setPreviewCurrency] = useState('INR');
  const [previewTab, setPreviewTab] = useState('cashflow');
  const [authMode, setAuthMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const heroMetrics = useMemo(() => {
    const balanceInr = 1094800;
    const inflowInr = 253000;
    const budgetUsedInr = 50300;
    const budgetCapInr = 85000;
    return {
      balance: formatPreviewMoney(balanceInr, previewCurrency),
      balanceRaw: balanceInr * previewRates[previewCurrency].factor,
      inflowRaw: inflowInr * previewRates[previewCurrency].factor,
      budgetUsedRaw: budgetUsedInr * previewRates[previewCurrency].factor,
      budgetCapRaw: budgetCapInr * previewRates[previewCurrency].factor
    };
  }, [previewCurrency]);

  async function submitAuth(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await apiRequest(`/auth/${authMode}`, null, {
        method: 'POST',
        body: JSON.stringify(form)
      });
      onAuthenticated(result.token, result.user);
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }

  function scrollToSection(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="landing-shell">
      <ScrollProgressBar />
      <div className="ambient-backdrop" aria-hidden="true">
        <span className="aurora-orb orb-1" />
        <span className="aurora-orb orb-2" />
        <span className="aurora-orb orb-3" />
        <div className="grid-overlay" />
      </div>

      <header className="landing-nav-wrap">
        <nav className="landing-nav" aria-label="Landing navigation">
          <a href="#top" className="brand landing-brand" onClick={event => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <span className="brand-mark">S</span>
            <span>SpendWise</span>
            <span className="version-chip">v2.0</span>
          </a>

          <div className="landing-links">
            <button type="button" className="nav-link-btn" onClick={() => scrollToSection('capabilities')}>Capabilities</button>
            <button type="button" className="nav-link-btn" onClick={() => scrollToSection('architecture')}>Architecture</button>
            <button type="button" className="nav-link-btn" onClick={() => scrollToSection('auth-access')}>Cloud Access</button>
          </div>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="icon-pill-btn"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
            <button type="button" className="ghost-btn compact-btn" onClick={() => scrollToSection('auth-access')}>
              Sign in
            </button>
            <button type="button" className="primary-btn compact-btn" onClick={onLaunchDemo}>
              Live Demo →
            </button>
          </div>
        </nav>
      </header>

      <main id="top" className="landing-main">
        {/* HERO SECTION */}
        <section className="hero-section">
          <div className="hero-copy">
            <Reveal delay={40}>
              <div className="hero-badge">
                <span className="live-dot" />
                <span>EXECUTIVE FINANCIAL INTELLIGENCE · FULL-STACK MERN</span>
              </div>
            </Reveal>

            <Reveal delay={110}>
              <h1 className="hero-title">
                Financial clarity engineered for{' '}
                <span className="gradient-shimmer">modern precision.</span>
              </h1>
            </Reveal>

            <Reveal delay={180}>
              <p className="hero-subtitle">
                SpendWise unifies real-time cash flow telemetry, six-month predictive analytics,
                automated budget guardrails, and encrypted cloud persistence inside an ultra-responsive
                workspace built to enterprise engineering standards.
              </p>
            </Reveal>

            <Reveal delay={250}>
              <div className="hero-cta-row">
                <button type="button" className="primary-btn hero-primary-cta" onClick={onLaunchDemo}>
                  <span>Launch Interactive Demo</span>
                  <span className="cta-arrow">→</span>
                </button>
                <button type="button" className="ghost-btn hero-secondary-cta" onClick={() => scrollToSection('auth-access')}>
                  Create Cloud Account
                </button>
              </div>
            </Reveal>

            <Reveal delay={320}>
              <div className="hero-proof-row">
                <div className="proof-metric">
                  <strong>60 fps</strong>
                  <span>GPU-accelerated motion</span>
                </div>
                <div className="proof-divider" />
                <div className="proof-metric">
                  <strong>Bcrypt-12</strong>
                  <span>JWT &amp; scoped MongoDB</span>
                </div>
                <div className="proof-divider" />
                <div className="proof-metric">
                  <strong>4 Currencies</strong>
                  <span>INR · USD · EUR · GBP</span>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={160} direction="scale" className="hero-preview-col">
            <SpotlightCard className="hero-telemetry-card">
              <div className="telemetry-header">
                <div>
                  <span className="eyebrow">LIVE TELEMETRY PREVIEW</span>
                  <h2 className="telemetry-title">Executive Cash Overview</h2>
                </div>
                <div className="currency-switcher" role="group" aria-label="Preview currency">
                  {Object.keys(previewRates).map(code => (
                    <button
                      key={code}
                      type="button"
                      className={`curr-pill ${previewCurrency === code ? 'active' : ''}`}
                      onClick={() => setPreviewCurrency(code)}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="telemetry-balance-row">
                <div>
                  <span className="telemetry-label">Net Liquidity Position</span>
                  <div className="telemetry-big-value tabular">
                    <AnimatedNumber
                      value={heroMetrics.balanceRaw}
                      formatter={val =>
                        new Intl.NumberFormat(previewCurrency === 'INR' ? 'en-IN' : 'en-US', {
                          style: 'currency',
                          currency: previewCurrency,
                          maximumFractionDigits: previewCurrency === 'INR' ? 0 : 2
                        }).format(val)
                      }
                    />
                  </div>
                </div>
                <span className="trend-chip positive">▲ +18.4% savings velocity</span>
              </div>

              <div className="telemetry-tabs" role="tablist">
                {[
                  ['cashflow', 'Cash Flow'],
                  ['budget', 'Budget Guardrail'],
                  ['ledger', 'Recent Moves']
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={previewTab === id}
                    className={`telemetry-tab ${previewTab === id ? 'active' : ''}`}
                    onClick={() => setPreviewTab(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="telemetry-stage" key={previewTab}>
                {previewTab === 'cashflow' && (
                  <div className="telemetry-pane">
                    <svg className="hero-sparkline" viewBox="0 0 400 120" fill="none" aria-label="Six-month cash flow curve">
                      <defs>
                        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--lavender)" stopOpacity="0.34" />
                          <stop offset="100%" stopColor="var(--lavender)" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M10 92 C 65 86, 90 54, 140 60 C 190 66, 220 34, 270 38 C 320 42, 355 18, 390 14 L 390 116 L 10 116 Z"
                        fill="url(#sparkFill)"
                      />
                      <path
                        className="spark-stroke"
                        d="M10 92 C 65 86, 90 54, 140 60 C 190 66, 220 34, 270 38 C 320 42, 355 18, 390 14"
                        stroke="var(--lavender)"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <circle className="spark-pulse-dot" cx="390" cy="14" r="5" fill="var(--green)" />
                    </svg>
                    <div className="telemetry-mini-grid">
                      <div className="mini-stat">
                        <span>Monthly Inflow</span>
                        <strong className="tabular">{formatPreviewMoney(253000, previewCurrency)}</strong>
                      </div>
                      <div className="mini-stat">
                        <span>Burn Rate</span>
                        <strong className="tabular">{formatPreviewMoney(50300, previewCurrency)}</strong>
                      </div>
                      <div className="mini-stat">
                        <span>Savings Rate</span>
                        <strong className="tabular accent-green">80.1%</strong>
                      </div>
                    </div>
                  </div>
                )}

                {previewTab === 'budget' && (
                  <div className="telemetry-pane">
                    <div className="preview-budget-head">
                      <span>Monthly Operating Cap</span>
                      <strong className="tabular">59% utilized</strong>
                    </div>
                    <div className="progress-track shimmer-track">
                      <div className="progress-fill shimmer-fill" style={{ width: '59%' }} />
                    </div>
                    <div className="telemetry-mini-grid">
                      <div className="mini-stat">
                        <span>Allocated</span>
                        <strong className="tabular">{formatPreviewMoney(85000, previewCurrency)}</strong>
                      </div>
                      <div className="mini-stat">
                        <span>Remaining</span>
                        <strong className="tabular accent-green">{formatPreviewMoney(34700, previewCurrency)}</strong>
                      </div>
                      <div className="mini-stat">
                        <span>Runway Status</span>
                        <strong>Healthy</strong>
                      </div>
                    </div>
                  </div>
                )}

                {previewTab === 'ledger' && (
                  <div className="telemetry-pane preview-ledger-list">
                    {[
                      ['Monthly Base Compensation', 'Salary', '+2,15,000', true, 215000],
                      ['Advisory Consulting', 'Freelance', '+38,000', true, 38000],
                      ['Ergonomic Workstation', 'Shopping', '−14,500', false, 14500]
                    ].map(([title, cat, _raw, isIncome, amt]) => (
                      <div key={title} className="preview-ledger-row">
                        <div>
                          <strong>{title}</strong>
                          <span>{cat}</span>
                        </div>
                        <span className={`tabular ${isIncome ? 'type-income' : 'type-expense'}`}>
                          {isIncome ? '+' : '−'}
                          {formatPreviewMoney(amt, previewCurrency)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="telemetry-footer">
                <span>Interactive sandbox ready · No signup required</span>
                <button type="button" className="text-btn" onClick={onLaunchDemo}>
                  Open full workspace →
                </button>
              </div>
            </SpotlightCard>
          </Reveal>
        </section>

        {/* TRUST / STANDARDS MARQUEE */}
        <section className="marquee-section" aria-label="Engineering standards">
          <div className="marquee-track">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <span key={`${item}-${idx}`} className="marquee-pill">
                <span className="marquee-diamond">◆</span>
                {item}
              </span>
            ))}
          </div>
        </section>

        {/* BENTO CAPABILITIES */}
        <section id="capabilities" className="landing-section">
          <Reveal>
            <div className="section-header-center">
              <span className="eyebrow">PLATFORM CAPABILITIES</span>
              <h2>Built like institutional fintech. Crafted for daily clarity.</h2>
              <p>
                Every interaction, chart transition, and database query is tuned for zero friction,
                deterministic accuracy, and effortless executive visibility.
              </p>
            </div>
          </Reveal>

          <div className="bento-grid">
            <Reveal delay={40} className="bento-span-2">
              <SpotlightCard className="bento-card">
                <div className="bento-icon purple">▥</div>
                <h3>Six-Month Cash Flow Intelligence</h3>
                <p>
                  Visualize income velocity against expense burn across rolling six-month windows with
                  interactive Chart.js area curves and category ranking bars.
                </p>
                <div className="bento-bars" aria-hidden="true">
                  {[42, 64, 58, 86, 74, 96].map((h, index) => (
                    <span key={index} className="bento-bar" style={{ '--h': `${h}%`, '--d': `${index * 80}ms` }} />
                  ))}
                </div>
              </SpotlightCard>
            </Reveal>

            <Reveal delay={100}>
              <SpotlightCard className="bento-card">
                <div className="bento-icon green">◎</div>
                <h3>Proactive Budget Guardrails</h3>
                <p>
                  Live monthly spend gauges, animated SVG utilization rings, and early threshold alerts
                  before overspend happens.
                </p>
              </SpotlightCard>
            </Reveal>

            <Reveal delay={140}>
              <SpotlightCard className="bento-card">
                <div className="bento-icon blue">⇄</div>
                <h3>Multi-Currency Precision</h3>
                <p>
                  Native formatting across INR, USD, EUR, and GBP powered by standardized locale rules and
                  tabular monospace numerals.
                </p>
              </SpotlightCard>
            </Reveal>

            <Reveal delay={180}>
              <SpotlightCard className="bento-card">
                <div className="bento-icon orange">⇩</div>
                <h3>Instant CSV Audit Export</h3>
                <p>
                  Filter by type, category, or keyword and export clean RFC-4180 CSV statements for tax,
                  reimbursement, or spreadsheet modeling.
                </p>
              </SpotlightCard>
            </Reveal>

            <Reveal delay={220} className="bento-span-2">
              <SpotlightCard className="bento-card bento-dual">
                <div>
                  <div className="bento-icon purple">✦</div>
                  <h3>Dual-Mode Access: Live Sandbox &amp; Cloud Sync</h3>
                  <p>
                    Recruiters, teammates, and evaluators can explore the full application immediately via
                    the Interactive Demo Sandbox — or sign in for MongoDB Atlas cloud persistence.
                  </p>
                </div>
                <button type="button" className="primary-btn" onClick={onLaunchDemo}>
                  Try Sandbox Now →
                </button>
              </SpotlightCard>
            </Reveal>
          </div>
        </section>

        {/* ARCHITECTURE & SECURITY */}
        <section id="architecture" className="landing-section">
          <Reveal>
            <div className="section-header-center">
              <span className="eyebrow">SYSTEM ARCHITECTURE &amp; SECURITY</span>
              <h2>Production-ready engineering from UI to indexed storage.</h2>
              <p>
                Designed with clean separation of concerns, strict ownership enforcement, and serverless
                deployment parity.
              </p>
            </div>
          </Reveal>

          <div className="arch-pipeline">
            <Reveal delay={60}>
              <SpotlightCard className="arch-node">
                <span className="arch-step">01 · PRESENTATION TIER</span>
                <h3>React 19 + Vite + Chart.js</h3>
                <ul>
                  <li>GPU-composited transitions &amp; reduced-motion media queries</li>
                  <li>Dual light/dark CSS token system with zero layout shift</li>
                  <li>Optimistic local state + client-side demo sandbox</li>
                </ul>
              </SpotlightCard>
            </Reveal>

            <div className="arch-connector" aria-hidden="true">→</div>

            <Reveal delay={140}>
              <SpotlightCard className="arch-node">
                <span className="arch-step">02 · API GATEWAY TIER</span>
                <h3>Express 5 + JWT Middleware</h3>
                <ul>
                  <li>7-day signed Bearer tokens &amp; strict route protection</li>
                  <li>20kb JSON body guard, regex-safe search escaping, CORS allowlist</li>
                  <li>Serverless-ready Vercel Function entrypoint (<code>api/index.mjs</code>)</li>
                </ul>
              </SpotlightCard>
            </Reveal>

            <div className="arch-connector" aria-hidden="true">→</div>

            <Reveal delay={220}>
              <SpotlightCard className="arch-node">
                <span className="arch-step">03 · PERSISTENCE TIER</span>
                <h3>MongoDB Atlas + Mongoose</h3>
                <ul>
                  <li>Bcrypt 12-round salted password hashing (<code>select: false</code>)</li>
                  <li>Compound index on <code>(owner, date, createdAt)</code> for O(log n) reads</li>
                  <li>Ownership-scoped delete &amp; query enforcement on every record</li>
                </ul>
              </SpotlightCard>
            </Reveal>
          </div>
        </section>

        {/* CLOUD ACCESS / AUTH */}
        <section id="auth-access" className="landing-section auth-access-section">
          <Reveal className="auth-access-grid">
            <div className="auth-access-copy">
              <span className="eyebrow">GLOBAL CLOUD ACCOUNT</span>
              <h2>Save your real ledger to MongoDB Atlas, or test instantly.</h2>
              <p>
                Create an encrypted SpendWise account to persist transactions across devices, or launch
                the pre-seeded Interactive Demo in one click with zero registration.
              </p>
              <div className="access-highlights">
                <div><strong>✓</strong> Zero-friction Live Demo Sandbox</div>
                <div><strong>✓</strong> 7-day JWT session authentication</div>
                <div><strong>✓</strong> Real-time budget &amp; 6-month analytics</div>
              </div>
              <button type="button" className="ghost-btn" onClick={onLaunchDemo}>
                Launch Interactive Demo without signing up →
              </button>
            </div>

            <SpotlightCard className="auth-card landing-auth-card">
              <div className="auth-tabs" role="tablist" aria-label="Account access">
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'login'}
                  className={authMode === 'login' ? 'auth-tab active' : 'auth-tab'}
                  onClick={() => setAuthMode('login')}
                >
                  Login
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'signup'}
                  className={authMode === 'signup' ? 'auth-tab active' : 'auth-tab'}
                  onClick={() => setAuthMode('signup')}
                >
                  Create account
                </button>
              </div>

              <h3>{authMode === 'login' ? 'Welcome back' : 'Create your SpendWise account'}</h3>
              <p className="auth-intro">
                {authMode === 'login'
                  ? 'Sign in to access your cloud-persisted financial workspace.'
                  : 'Register with encrypted credentials and start tracking in seconds.'}
              </p>

              <form className="form-stack" onSubmit={submitAuth}>
                {authMode === 'signup' && (
                  <label>
                    Full name
                    <input
                      autoComplete="name"
                      maxLength="40"
                      required
                      value={form.name}
                      onChange={event => setForm({ ...form, name: event.target.value })}
                      placeholder="Aarav Mehta"
                    />
                  </label>
                )}
                <label>
                  Email
                  <input
                    autoComplete="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={event => setForm({ ...form, email: event.target.value })}
                    placeholder="you@company.com"
                  />
                </label>
                <label>
                  Password
                  <input
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    type="password"
                    minLength="8"
                    required
                    value={form.password}
                    onChange={event => setForm({ ...form, password: event.target.value })}
                    placeholder="At least 8 characters"
                  />
                </label>
                <button className="primary-btn full-btn" disabled={busy}>
                  {busy ? 'Authenticating…' : authMode === 'login' ? 'Sign In to Workspace' : 'Create Cloud Account'}
                </button>
              </form>
            </SpotlightCard>
          </Reveal>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="brand">
            <span className="brand-mark">S</span>
            <span>SpendWise</span>
          </div>
          <p>Engineered for executive clarity · React 19, Express 5, MongoDB Atlas</p>
        </div>
      </footer>
    </div>
  );
}
