import './App.css';
import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import ChatApp from './functionality/aichat.jsx';
import Functionality from './functionality/funchome.jsx';
import Pricing from './user/pricing.js';
import Dashboard from './functionality/dashboard.jsx';
import Settings from './functionality/settings.jsx';
import ContentScheduler from './functionality/contentscheduler.jsx';
import Onboarding from './functionality/onboarding.jsx';
import SubscriptionPage from './functionality/subscription.jsx';
import CreditsPage from './functionality/credits.jsx';
import UsagePage from './functionality/usage.jsx';
import ExperiencesPage from './functionality/experiences.jsx';
import OpinionsPage from './functionality/opinions.jsx';
import PostsPage from './functionality/posts.jsx';
import WorkspacesPage from './functionality/workspaces.jsx';
import AdminDashboard from'./admin/admindashboard.jsx';
import Login from './Login/Login.jsx';
import CreateAccount from './Login/createaccount.jsx';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import NotAuthorized from './auth/NotAuthorized.jsx';
import { apiClient } from './api/client';
import { BarChart3, ChevronRight, Search, Sparkles, Target, Users } from 'lucide-react';
 
/* ─── Nav ─── */
function Nav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, logout } = useAuth();

  const jumpTo = sectionId => {
    if (location.pathname === '/') {
      const section = document.getElementById(sectionId);
      section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    navigate(`/?section=${sectionId}`);
  };

  return (
    <nav className="nav">
      <Link to="/" className="nav__logo">
        <span>Optimos</span>
      </Link>
      <ul className="nav__links">
        <li><button type="button" onClick={() => jumpTo('features')}>Features</button></li>
        <li><Link to="/pricing">Pricing</Link></li>
        <li><Link to={isAuthenticated ? '/dashboard' : '/dashboard-preview'}>{isAuthenticated ? 'Dashboard' : 'View dashboard preview'}</Link></li>
        {!isAuthenticated && <li><Link to="/login">Login</Link></li>}
        <li>
          <Link to={isAuthenticated ? '/dashboard' : '/dashboard-preview'} className="nav__cta">
            {isAuthenticated ? 'Open dashboard' : 'View dashboard preview'}
          </Link>
        </li>
        {isAdmin && <li><Link to="/admin">Admin</Link></li>}
        {isAuthenticated && (
          <li>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
            >
              Logout
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}
 
/* ─── Marquee ─── */
const MARQUEE_ITEMS = [
  'Profile Optimization','Content Strategy','Connection Building',
  'Analytics','AI-Powered Insights','Engagement Tracking','Brand Growth',
];
 
function Marquee() {
  // doubled for seamless loop
  const items = [...MARQUEE_ITEMS, '·', ...MARQUEE_ITEMS, '·',
                 ...MARQUEE_ITEMS, '·', ...MARQUEE_ITEMS, '·'];
  return (
    <div className="marquee">
      <div className="marquee__track">
        {items.map((item, i) => (
          <span key={i} className={item === '·' ? 'dot' : ''}>{item}</span>
        ))}
      </div>
    </div>
  );
}
 
/* ─── Services ─── */
const SERVICES = [
  { color: 'violet', icon: <Target size={21} aria-hidden="true" />, title: 'Content Intelligence',
    desc: 'Assess hooks, readability, structure, specificity, interaction opportunities, and topic overlap with clear explanations.' },
  { color: 'cyan', icon: <BarChart3 size={21} aria-hidden="true" />, title: 'Engagement Intelligence',
    desc: 'Summarise observed engagement and compare posts only when the available data supports a valid comparison.' },
  { color: 'pink', icon: <Sparkles size={21} aria-hidden="true" />, title: 'AI Content Assistant',
    desc: 'Get practical help improving hooks, structure, clarity, and writing. Suggestions are generated, not measured evidence.' },
  { color: 'amber', icon: <Search size={21} aria-hidden="true" />, title: 'Pattern Discovery',
    desc: 'Identify useful topics and content patterns from your own observed outcomes to guide your next publishing decision.' },
];
 
/* ─── Home page ─── */
function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [demoText, setDemoText] = useState('');
  const [demoResult, setDemoResult] = useState(null);

  const jumpToSection = sectionId => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const runDemo = () => {
    const text = demoText.trim();
    if (!text) return;
    const words = text.split(/\s+/).filter(Boolean);
    const sentences = text.split(/[.!?]+/).filter(part => part.trim());
    const questionCount = (text.match(/\?/g) || []).length;
    setDemoResult({
      hook: words.length >= 8 ? 'Clear opening' : 'Strengthen the opening',
      readability: words.length <= 220 ? 'Easy to scan' : 'Consider shorter sentences',
      structure: sentences.length >= 3 ? 'Well segmented' : 'Add clearer sections',
      specificity: /\b(percent|%|data|example|result|client|team|revenue|users?)\b/i.test(text) ? 'Specific detail present' : 'Add a concrete example',
      interaction: questionCount > 0 ? 'Invites a response' : 'Add a relevant question',
    });
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const sectionId = params.get('section');
    if (!sectionId) return;

    const section = document.getElementById(sectionId);
    if (!section) return;
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.search]);
 
  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="orb orb--1" />
        <div className="orb orb--2" />
        <div className="orb orb--3" />
 
        <div className="hero__badge">
          <span className="hero__badge-dot" />
          LinkedIn Content Intelligence
        </div>
 
        <h1 className="hero__title">
          Stop guessing.<br />
          <span className="t-cyan">Start growing</span>
          <span className="t-grad"> on LinkedIn.</span>
        </h1>
 
        <p className="hero__sub">
          Understand your content, discover what resonates with your audience,
          and build a smarter LinkedIn growth strategy.
        </p>
 
        <div className="hero__actions">
          <button className="btn-grad" onClick={() => navigate('/register')}>
            Start growing today
          </button>
          <button className="btn-outline" onClick={() => jumpToSection('demo')}>
            Explore the platform <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="dashboard-preview" aria-label="Illustrative Optimos dashboard preview">
          <div className="dashboard-preview__header">
            <div>
              <span className="dashboard-preview__eyebrow">Content overview</span>
              <strong>Last 30 days</strong>
            </div>
            <span className="demo-label">Illustrative demo data</span>
          </div>
          <div className="dashboard-preview__metrics">
            <div><span>Engagement rate</span><strong>4.8%</strong></div>
            <div><span>Posts analysed</span><strong>24</strong></div>
          </div>
          <div className="dashboard-preview__chart" aria-label="Illustrative engagement trend chart">
            <div className="chart-grid"><i /><i /><i /></div>
            <svg viewBox="0 0 600 150" role="img" aria-label="Illustrative upward engagement trend">
              <path d="M0 118 C80 112 100 82 170 92 S280 70 330 78 S430 35 600 48" fill="none" stroke="#2876D2" strokeWidth="5" strokeLinecap="round" />
              <path d="M0 118 C80 112 100 82 170 92 S280 70 330 78 S430 35 600 48 L600 150 L0 150 Z" fill="rgba(40,118,210,.10)" />
            </svg>
          </div>
        </div>
 
      </section>
 
      <Marquee />
 
      {/* PROBLEM */}
      <section className="section" id="problem">
        <div className="section-inner">
          <div className="section__tag">The problem</div>
          <h2 className="section__title">Your content deserves<br />more than guesswork.</h2>
          <div className="problem-grid">
            {[
              ['Inconsistent growth', 'You publish regularly, but do not understand why some posts perform better than others.'],
              ['No meaningful insights', 'Likes and comments are visible, but the useful patterns behind them remain unclear.'],
              ['Content guesswork', 'You do not know which topics, hooks, structures, or formats deserve more attention.'],
            ].map(([title, desc], index) => (
              <article className="problem-card" key={title}>
                <span>0{index + 1}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section section--alt" id="features">
        <div className="section-inner">
          <div className="section__tag">Platform capabilities</div>
          <h2 className="section__title">Understand the content.<br />Improve the next decision.</h2>
          <p className="section__desc">
            Heuristic content scores assess characteristics. They are not predictions of future engagement.
          </p>
 
          <div className="services-grid">
            {SERVICES.map(({ color, icon, title, desc }) => (
              <div key={title} className={`card card--${color}`}>
                <div className={`icon-box icon-box--${color}`}>{icon}</div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
 
      {/* HOW IT WORKS */}
      <section className="section" id="how">
        <div className="section-inner">
          <div className="section__tag">How it works</div>
          <h2 className="section__title">From content to<br />a clearer strategy.</h2>
          <div className="workflow-grid">
            {[
              ['Import your content', 'Bring in LinkedIn posts and relevant engagement data through supported ingestion methods.'],
              ['Analyse your content', 'The engine examines content characteristics and the observed performance that is available.'],
              ['Improve your strategy', 'Use understandable insights and recommendations to make better publishing decisions.'],
            ].map(([title, desc], index) => (
              <article className="workflow-step" key={title}>
                <span>{index + 1}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE DEMO */}
      <section className="section section--demo" id="demo">
        <div className="section-inner demo-layout">
          <div>
            <div className="section__tag">Sample demonstration</div>
            <h2 className="section__title">Test the first<br />layer of insight.</h2>
            <p className="section__desc">
              Paste a sample post to explore a qualitative, heuristic assessment.
              This local demo does not connect to a live analysis service or predict performance.
            </p>
          </div>
          <div className="demo-panel">
            <label htmlFor="demo-post">LinkedIn post</label>
            <textarea
              id="demo-post"
              value={demoText}
              onChange={event => setDemoText(event.target.value.slice(0, 3000))}
              placeholder="Paste a LinkedIn post sample here..."
              rows={8}
            />
            <div className="demo-panel__meta">
              <span>{demoText.length} characters</span>
              <button type="button" className="btn-grad" onClick={runDemo} disabled={!demoText.trim()}>
                Analyse sample
              </button>
            </div>
            {demoResult && (
              <div className="demo-results" aria-live="polite">
                {Object.entries(demoResult).map(([dimension, result]) => (
                  <div className="demo-result" key={dimension}>
                    <span>{dimension.replace(/([A-Z])/g, ' $1')}</span>
                    <strong>{result}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* USE CASES */}
      <section className="section" id="use-cases">
        <div className="section-inner">
          <div className="section__tag">Built for clear use cases</div>
          <h2 className="section__title">A smarter strategy,<br />for every kind of profile.</h2>
          <div className="use-case-grid">
            {[
              ['Individual professionals', 'Build a credible personal brand with a clearer understanding of your own content.', <Users size={20} aria-hidden="true" />],
              ['Founders', 'Develop consistent awareness and make better decisions about the stories behind your business.', <Target size={20} aria-hidden="true" />],
              ['Creators', 'Discover repeatable formats and topics that deserve a place in your publishing strategy.', <Sparkles size={20} aria-hidden="true" />],
              ['Consultants & agencies', 'Compare, explain, and report on client content with a structured analysis workflow.', <BarChart3 size={20} aria-hidden="true" />],
            ].map(([title, desc, icon]) => (
              <article className="use-case" key={title}>{icon}<h3>{title}</h3><p>{desc}</p></article>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING PREVIEW */}
      <section className="section section--alt" id="pricing-preview">
        <div className="section-inner">
          <div className="section__tag">Pricing</div>
          <h2 className="section__title">Start with what fits.<br />Upgrade as your strategy grows.</h2>
          <div className="pricing-preview-grid">
            {[
              ['Basic', '£9.99', 'Individuals starting to take LinkedIn seriously'],
              ['Growth', '£24.99', 'Creators, founders, and professionals building an audience'],
              ['Agency', '£79.99', 'Consultants and teams managing multiple client profiles'],
            ].map(([name, price, desc]) => (
              <article className={name === 'Growth' ? 'pricing-preview pricing-preview--popular' : 'pricing-preview'} key={name}>
                {name === 'Growth' && <span className="popular-label">Most popular</span>}
                <h3>{name}</h3>
                <p className="pricing-preview__price">{price}<span>/month</span></p>
                <p>{desc}</p>
                <button type="button" className="btn-outline pricing-preview__cta" onClick={() => navigate('/pricing')}>View plan</button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" id="faq">
        <div className="section-inner faq-layout">
          <div>
            <div className="section__tag">Frequently asked questions</div>
            <h2 className="section__title">Clear answers.<br />No inflated claims.</h2>
          </div>
          <div className="faq-list">
            <details>
              <summary>Does Optimos predict future post performance?</summary>
              <p>No. Current analysis is heuristic and content-focused, while engagement summaries reflect observed data. Performance prediction is not advertised as a working model.</p>
            </details>
            <details>
              <summary>Does Optimos connect directly to LinkedIn?</summary>
              <p>Direct LinkedIn account connectivity is not yet implemented. Supported workflows should use importing or ingestion of available post and engagement data.</p>
            </details>
            <details>
              <summary>What happens when I reach a usage limit?</summary>
              <p>Limits are intended to be explained clearly. You can wait for the next billing period or upgrade to a plan with a suitable allowance.</p>
            </details>
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="section section--alt" id="why">
        <div className="section-inner">
          <div className="why-split">
 
            <div>
              <div className="section__tag">Why Optimos</div>
              <h2 className="section__title">Understand more.<br />Publish with purpose.</h2>
              <p className="section__desc">
                Optimos helps professionals interpret observed engagement and content
                characteristics, then identify useful patterns for the next post.
              </p>
 
              <div className="why-checks">
                {[
                  { box: 'cyan',   title: 'Backend-connected account data', desc: 'Account and settings screens display values returned by your authenticated API.' },
                  { box: 'violet', title: 'Usage and entitlements', desc: 'Subscription, credits, and usage views read their values from backend responses.' },
                  { box: 'pink',   title: 'Content workflows', desc: 'Create AI drafts and manage posts through the configured backend services.' },
                ].map(({ box, title, desc }) => (
                  <div key={title} className="why-item">
                    <div className={`check-box check-box--${box}`}>✓</div>
                    <div className="why-text">
                      <h4>{title}</h4>
                      <p>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
 
      {/* CTA */}
      <section className="cta-section" id="contact">
        <div className="cta-inner">
          <div className="section__tag" style={{ marginBottom: '1rem' }}>Ready to grow?</div>
          <h2>
            START BUILDING YOUR<br />
            <span>PRESENCE TODAY</span>
          </h2>
          <p>
            Build your LinkedIn presence with Optimos.
          </p>
          <div className="cta-btns">
            <button className="btn-grad btn-lg" onClick={() => navigate('/aichat')}>
              Get started free
            </button>
            <button className="btn-outline btn-lg" onClick={() => navigate('/contact')}>
              Contact us
            </button>
          </div>
        </div>
      </section>
 
      {/* FOOTER */}
      <footer className="footer">
        <span className="footer__logo">lynxstrat</span>
        <p>© {new Date().getFullYear()} Optimos. All rights reserved.</p>
        <nav className="footer__links">
          {['Privacy', 'Terms', 'Blog', 'About'].map(l => (
            <button key={l} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textDecoration: 'none', fontSize: 'inherit' }}>{l}</button>
          ))}
        </nav>
      </footer>
    </>
  );
}
 
/* ─── Contact page ─── */
function Contact() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '6rem 2rem', position: 'relative', zIndex: 1,
    }}>
      <div className="card" style={{ maxWidth: 480, width: '100%', textAlign: 'center', padding: '3rem' }}>
        <h2 className="section__title" style={{ fontSize: '3rem' }}>GET IN TOUCH</h2>
        <p style={{ color: 'var(--muted)', marginBottom: '2rem', lineHeight: 1.65 }}>
          Contact information is not provided by the configured backend.
        </p>
      </div>
    </div>
  );
}

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="not-found">
      <div className="not-found__card">
        <h1>404</h1>
        <p>The page you requested does not exist.</p>
        <button className="btn-grad" onClick={() => navigate('/')}>Go home</button>
      </div>
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [rateLimitNotice, setRateLimitNotice] = useState(null);
  const isMarketingRoute = ['/', '/pricing', '/contact', '/login', '/register'].includes(location.pathname);

  useEffect(() => {
    const unsubscribe = apiClient.rateLimit.subscribe((context) => {
      if (!context || Number(context.status) !== 429) {
        return;
      }

      const cooldownMs = Number(context.cooldownMs) > 0 ? Number(context.cooldownMs) : 5000;
      const retryInSeconds = Math.ceil(cooldownMs / 1000);

      setRateLimitNotice({
        message: `Rate limit reached. Retry in ${retryInSeconds}s.`,
        requestId: context.requestId || null,
      });
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!rateLimitNotice) return;

    const timeout = setTimeout(() => {
      setRateLimitNotice(null);
    }, 7000);

    return () => clearTimeout(timeout);
  }, [rateLimitNotice]);

  return (
    <>
      {rateLimitNotice && (
        <div className="rate-limit-banner" role="alert">
          <span>{rateLimitNotice.message}</span>
          {rateLimitNotice.requestId && <span className="rate-limit-banner__id">Request ID: {rateLimitNotice.requestId}</span>}
        </div>
      )}
      {isMarketingRoute && <Nav />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <CreateAccount />} />
        <Route path="/aichat" element={<ProtectedRoute><ChatApp /></ProtectedRoute>} />
        <Route path="/funchome" element={<ProtectedRoute><Functionality /></ProtectedRoute>} />
        <Route path="/dashboard-preview" element={<Dashboard />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
        <Route path="/contentscheduler" element={<ProtectedRoute><ContentScheduler /></ProtectedRoute>} />
        <Route path="/content" element={<Navigate to="/contentscheduler" replace />} />
        <Route path="/scheduler" element={<Navigate to="/contentscheduler" replace />} />
        <Route path="/profile" element={<Navigate to="/funchome" replace />} />
        <Route path="/analytics" element={<Navigate to="/dashboard" replace />} />
        <Route path="/connections" element={<Navigate to="/funchome" replace />} />
        <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
        <Route path="/not-authorized" element={<NotAuthorized />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/subscription" element={<ProtectedRoute><SubscriptionPage /></ProtectedRoute>} />
        <Route path="/credits" element={<ProtectedRoute><CreditsPage /></ProtectedRoute>} />
        <Route path="/usage" element={<ProtectedRoute><UsagePage /></ProtectedRoute>} />
        <Route path="/workspaces" element={<ProtectedRoute><WorkspacesPage /></ProtectedRoute>} />
        <Route path="/experiences" element={<ProtectedRoute><ExperiencesPage /></ProtectedRoute>} />
        <Route path="/opinions" element={<ProtectedRoute><OpinionsPage /></ProtectedRoute>} />
        <Route path="/posts" element={<ProtectedRoute><PostsPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
 
/* ─── Root ─── */
export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
