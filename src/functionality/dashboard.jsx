import React, { useEffect, useState } from 'react';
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

function AccountSummaryCards() {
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

function RecentPosts() {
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

export default function Dashboard() {
  const { user } = useAuth();
  const name = user?.full_name || user?.name || user?.username;

  return (
    <InternalAppShell title="Dashboard" activeNav="dashboard">
      <main className="dashboard-main">
        <div className="greeting">
          <h1 className="greeting__title">
            {name ? `WELCOME, ${name}` : 'YOUR WORKSPACE'}
          </h1>
          <p className="greeting__sub">Account information supplied by your backend.</p>
        </div>

        <AccountSummaryCards />

        <div className="bottom-row">
          <RecentPosts />
        </div>
      </main>
    </InternalAppShell>
  );
}
