import React from 'react';
import InternalAppShell from '../layout/InternalAppShell.jsx';
import { useSubscriptionData } from '../subscription/useSubscriptionData';
import './subscription.css';

function formatMaybeNumber(value) {
  return Number.isFinite(value) ? value.toLocaleString() : 'N/A';
}

export default function SubscriptionPage() {
  const {
    tier,
    subscription,
    creditsBalance,
    usageSummary,
    featureAccess,
    isLoading,
    error,
    refresh,
  } = useSubscriptionData();

  return (
    <InternalAppShell title="Subscription" activeNav="subscription">
      <main className="subscription-page">
        <header className="subscription-hero">
          <p className="subscription-kicker">Plan and entitlements</p>
          <h1>Control your workspace limits</h1>
          <p>
            Your backend subscription and entitlement response drives what is available in the UI.
          </p>
        </header>

        {error && (
          <div className="subscription-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={refresh}>Retry</button>
          </div>
        )}

        <section className="subscription-summary" aria-label="Plan summary">
          <article>
            <h2>Current tier</h2>
            <p className="summary-value summary-value--tier">
              {isLoading ? 'Loading...' : tier || 'Not provided'}
            </p>
          </article>

          <article>
            <h2>Credits balance</h2>
            <p className="summary-value">{isLoading ? 'Loading...' : formatMaybeNumber(creditsBalance)}</p>
          </article>

          <article>
            <h2>Usage remaining</h2>
            <p className="summary-value">
              {isLoading
                ? 'Loading...'
                : `${formatMaybeNumber(usageSummary.remaining)} / ${formatMaybeNumber(usageSummary.limit)}`}
            </p>
          </article>
        </section>

        <section className="subscription-plans" aria-label="Subscription status">
          <h2>Subscription status</h2>
          <p>{isLoading ? 'Loading...' : subscription?.status || 'Not provided by backend'}</p>
          <p>
            {subscription?.renews_at
              ? `Renews ${new Date(subscription.renews_at).toLocaleDateString()}`
              : 'Renewal date not provided by backend'}
          </p>
        </section>

        <section className="subscription-entitlements" aria-label="Feature access">
          <h2>Feature access from entitlements</h2>
          <div className="entitlements-grid">
            {featureAccess.map(([feature, enabled]) => (
              <article key={feature}>
                <h3>{feature}</h3>
                <p>{enabled ? 'Enabled' : 'Locked'}</p>
              </article>
            ))}
            {!isLoading && featureAccess.length === 0 && (
              <p>No feature entitlements returned by backend.</p>
            )}
          </div>
        </section>
      </main>
    </InternalAppShell>
  );
}
