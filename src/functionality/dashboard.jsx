import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './dashboard.css';
import InternalAppShell from '../layout/InternalAppShell.jsx';
import { userDataService } from '../api/userDataService';
import { useAuth } from '../auth/AuthContext';
import { useSubscriptionData } from '../subscription/useSubscriptionData';
import { useCreditsData } from '../credits/useCreditsData';
import { useUsageData } from '../usage/useUsageData';

const formatNumber = value => (
  Number.isFinite(value) ? value.toLocaleString() : 'N/A'
);

function PreviewAccountSummaryCards() {
  return (
    <div className="stat-grid" aria-label="Illustrative account summary cards">
      <article className="stat-card stat-card--cyan">
        <div className="stat-card__label">Subscription</div>
        <div className="stat-card__value stat-card__value--cyan">GROWTH</div>
        <div className="stat-card__change"><span className="change__period">Illustrative preview plan</span></div>
      </article>
      <article className="stat-card stat-card--violet">
        <div className="stat-card__label">Credits</div>
        <div className="stat-card__value stat-card__value--violet">1,240</div>
        <div className="stat-card__change"><span className="change__period">Illustrative wallet balance</span></div>
      </article>
      <article className="stat-card stat-card--pink">
        <div className="stat-card__label">Recent usage</div>
        <div className="stat-card__value stat-card__value--pink">Completed</div>
        <div className="stat-card__change"><span className="change__period">Illustrative demo usage</span></div>
      </article>
    </div>
  );
}

function LiveAccountSummaryCards() {
  const {
    tier,
    usageSummary,
    isLoading: isSubscriptionLoading,
    error: subscriptionError,
  } = useSubscriptionData();
  const {
    creditsBalance,
    isLoading: isCreditsLoading,
    error: creditsError,
  } = useCreditsData();
  const {
    items,
    isLoading: isUsageLoading,
    error: usageError,
  } = useUsageData(1);

  const recentUsage = items[0] || null;

  return (
    <div className="stat-grid" aria-label="Account summary cards">
      <article className="stat-card stat-card--cyan">
        <div className="stat-card__label">Subscription</div>
        <div className="stat-card__value stat-card__value--cyan">
          {isSubscriptionLoading ? 'Loading...' : tier ? tier.toUpperCase() : 'N/A'}
        </div>
        <div className="stat-card__change">
          <span className="change__period">
            {isSubscriptionLoading
              ? 'Loading subscription details...'
              : subscriptionError || `${formatNumber(usageSummary.remaining)} / ${formatNumber(usageSummary.limit)} usage remaining`}
          </span>
        </div>
      </article>

      <article className="stat-card stat-card--violet">
        <div className="stat-card__label">Credits</div>
        <div className="stat-card__value stat-card__value--violet">
          {isCreditsLoading ? 'Loading...' : formatNumber(creditsBalance)}
        </div>
        <div className="stat-card__change">
          <span className="change__period">{creditsError || 'Current wallet balance'}</span>
        </div>
      </article>

      <article className="stat-card stat-card--pink">
        <div className="stat-card__label">Recent usage</div>
        <div className="stat-card__value stat-card__value--pink">
          {isUsageLoading ? 'Loading...' : recentUsage?.status || 'N/A'}
        </div>
        <div className="stat-card__change">
          <span className="change__period">
            {isUsageLoading
              ? 'Loading latest usage entry...'
              : usageError || (
                recentUsage
                  ? `${formatNumber(
                      recentUsage.credits_charged == null || recentUsage.credits_charged === ''
                        ? NaN
                        : Number(recentUsage.credits_charged)
                    )} credits`
                  : 'No usage returned by backend'
              )}
          </span>
        </div>
      </article>
    </div>
  );
}

function PreviewRecentPosts() {
  const posts = [
    { id: 'preview-1', title: 'A practical framework for clearer LinkedIn hooks', status: 'Published', scheduled_at: 'Illustrative sample post' },
    { id: 'preview-2', title: 'What three common post structures can teach us', status: 'Draft', scheduled_at: 'Illustrative sample post' },
  ];

  return (
    <div className="panel">
      <div className="panel__header"><span className="panel__title">Recent posts</span></div>
      {posts.map(post => (
        <article className="post-item" key={post.id}>
          <div className="post-content">
            <div className="post-text">{post.title}</div>
            <div className="post-meta">
              <span className="post-type">{post.status}</span>
              <span className="post-status">{post.scheduled_at}</span>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function LiveRecentPosts() {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    userDataService.listPosts({ limit: 3, offset: 0 })
      .then(page => {
        if (active) setPosts(page.items);
      })
      .catch(loadError => {
        if (active) setError(loadError?.message || 'Unable to load posts.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="panel">
      <div className="panel__header">
        <span className="panel__title">Recent posts</span>
      </div>
      {isLoading && <p>Loading posts...</p>}
      {error && <p role="alert">{error}</p>}
      {!isLoading && !error && posts.length === 0 && <p>No posts returned by backend.</p>}
      {!isLoading && !error && posts.map((post, index) => {
        const scheduledAt = post.scheduled_at ? new Date(post.scheduled_at) : null;
        const content = post.title || post.body || post.content || 'Untitled post';

        return (
          <article className="post-item" key={post.id || post.post_id || index}>
            <div className="post-content">
              <div className="post-text">{content}</div>
              <div className="post-meta">
                <span className="post-type">{post.status || 'Status unavailable'}</span>
                <span className="post-status">
                  {scheduledAt && !Number.isNaN(scheduledAt.getTime())
                    ? scheduledAt.toLocaleString()
                    : 'Schedule unavailable'}
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

const PREVIEW_VIEWS = {
  profile: {
    title: 'PROFILE PREVIEW',
    subtitle: 'Illustrative profile and workspace settings.',
    items: [['Profile name', 'Alex Morgan'], ['Workspace', 'Optimos Growth'], ['LinkedIn profile', 'Not connected'], ['Publishing focus', 'Leadership and growth']],
  },
  content: {
    title: 'CONTENT PREVIEW',
    subtitle: 'Illustrative scheduled content and drafts.',
    items: [['Tuesday 09:30', 'Hook analysis: Product-led growth'], ['Wednesday 12:00', 'Draft: Three lessons from our first launch'], ['Friday 08:45', 'Scheduled: Building an audience with clarity']],
  },
  analytics: {
    title: 'ANALYTICS PREVIEW',
    subtitle: 'Illustrative engagement patterns. No live results are shown.',
    items: [['Engagement rate', '4.8%'], ['Posts analysed', '24'], ['Strongest format', 'Personal lesson'], ['Data period', 'Last 30 days']],
  },
  aichat: {
    title: 'AI CHAT PREVIEW',
    subtitle: 'Illustrative assistant interface. Sign in to use live AI features.',
    items: [['Suggested prompt', 'Improve this hook'], ['Generated format', 'Clear and specific'], ['Evidence label', 'Generated suggestion'], ['Measured data', 'Not available in preview']],
  },
  experiences: {
    title: 'EXPERIENCES PREVIEW',
    subtitle: 'Illustrative experience entries for profile strategy.',
    items: [['Current experience', 'Founder at Optimos'], ['Recent result', 'Built a repeatable content process'], ['Writing theme', 'Leadership'], ['Status', 'Illustrative data']],
  },
  opinions: {
    title: 'OPINIONS PREVIEW',
    subtitle: 'Illustrative audience opinion themes.',
    items: [['Top theme', 'Clear practical frameworks'], ['Audience need', 'Better content decisions'], ['Evidence type', 'Sample response'], ['Source', 'Illustrative only']],
  },
  posts: {
    title: 'POSTS PREVIEW',
    subtitle: 'Illustrative post library and status.',
    items: [['Published', 'A practical framework for clearer hooks'], ['Draft', 'What post structures teach us'], ['Scheduled', 'Three lessons from our first launch'], ['Library', 'Three sample posts']],
  },
  credits: {
    title: 'CREDITS PREVIEW',
    subtitle: 'Illustrative wallet balance and allowance.',
    items: [['Current balance', '1,240 credits'], ['Plan allowance', 'Illustrative Growth limit'], ['Recent activity', '120 credits'], ['Reset period', 'Next billing cycle']],
  },
  usage: {
    title: 'USAGE PREVIEW',
    subtitle: 'Illustrative analysis and AI consumption.',
    items: [['Posts analysed', '24 / 150'], ['AI requests', '38 / 500'], ['Current period', 'Illustrative month'], ['Limit behaviour', 'Upgrade or wait for reset']],
  },
  subscription: {
    title: 'SUBSCRIPTION PREVIEW',
    subtitle: 'Illustrative plan and billing information.',
    items: [['Plan', 'Growth'], ['Billing', 'Monthly'], ['Monthly price', '£24.99'], ['Status', 'Illustrative preview']],
  },
  workspaces: {
    title: 'CLIENT WORKSPACES PREVIEW',
    subtitle: 'Agency-only management for separate client profiles.',
    items: [['Agency limit', 'Up to 5 client workspaces'], ['Workspace 1', 'Illustrative client profile'], ['Workspace 2', 'Illustrative client profile'], ['Access', 'Agency plan only']],
  },
  settings: {
    title: 'SETTINGS PREVIEW',
    subtitle: 'Illustrative account preferences.',
    items: [['Email notifications', 'Enabled'], ['Weekly summary', 'Enabled'], ['Language', 'English'], ['LinkedIn connection', 'Not connected']],
  },
};

function PreviewView({ view }) {
  const data = PREVIEW_VIEWS[view];
  if (!data) return null;

  return (
    <>
      <div className="greeting">
        <h1 className="greeting__title">{data.title}</h1>
        <p className="greeting__sub">{data.subtitle}</p>
      </div>
      <div className="preview-grid">
        {data.items.map(([label, value]) => (
          <article className="preview-grid__item" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
    </>
  );
}

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const preview = !isAuthenticated;
  const previewView = new URLSearchParams(location.search).get('view');
  const name = user?.full_name || user?.name || user?.username;

  return (
    <InternalAppShell title={preview && previewView ? (PREVIEW_VIEWS[previewView]?.title.replace(' PREVIEW', '') || 'Dashboard') : 'Dashboard'} activeNav={previewView || 'dashboard'}>
      <main className="dashboard-main">
        {preview && previewView && PREVIEW_VIEWS[previewView] ? (
          <PreviewView view={previewView} />
        ) : (
          <>
            <div className="greeting">
              <h1 className="greeting__title">
                {preview ? 'DASHBOARD PREVIEW' : (name ? `WELCOME, ${name}` : 'YOUR WORKSPACE')}
              </h1>
              <p className="greeting__sub">
                {preview ? 'Illustrative dashboard data. Sign in to view live account information.' : 'Account information supplied by your backend.'}
              </p>
            </div>

            {preview ? <PreviewAccountSummaryCards /> : <LiveAccountSummaryCards />}

            <div className="bottom-row">
              {preview ? <PreviewRecentPosts /> : <LiveRecentPosts />}
            </div>
          </>
        )}
      </main>
    </InternalAppShell>
  );
}
