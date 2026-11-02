import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useSubscriptionData } from '../subscription/useSubscriptionData';
import './pricing.css';

// Placeholder plans until the backend exposes pricing.
const DUMMY_PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0/mo',
    desc: 'Try Optimos with the essentials.',
    features: ['100 credits / month', '1 connected account', 'Basic AI chat'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$29/mo',
    desc: 'For creators growing their audience.',
    features: ['5,000 credits / month', '5 connected accounts', 'Content scheduler', 'Usage analytics'],
  },
  {
    id: 'agency',
    name: 'Agency',
    price: '$99/mo',
    desc: 'For teams managing multiple brands.',
    features: ['25,000 credits / month', 'Unlimited accounts', 'Team seats', 'Priority support'],
  },
];

function SignedInPlan() {
  const {
    subscription,
    tier,
    creditsBalance,
    usageSummary,
    isLoading,
    error,
    refresh,
  } = useSubscriptionData();

  return (
    <section className="plans" aria-label="Backend subscription details">
      <article className="plan plan--current">
        <div className="plan__name">Current plan</div>
        <div className="plan__price">{isLoading ? 'Loading...' : tier || 'Not provided'}</div>
        <p className="plan__desc">
          Plan details and billing prices are not provided by the configured backend API.
        </p>
        {error && (
          <div role="alert">
            <p>{error}</p>
            <button type="button" onClick={refresh}>Retry</button>
          </div>
        )}
        {!isLoading && !error && (
          <dl>
            <dt>Status</dt>
            <dd>{subscription?.status || 'Not provided'}</dd>
            <dt>Credits</dt>
            <dd>{Number.isFinite(creditsBalance) ? creditsBalance.toLocaleString() : 'Not provided'}</dd>
            <dt>Usage remaining</dt>
            <dd>
              {Number.isFinite(usageSummary.remaining) && Number.isFinite(usageSummary.limit)
                ? `${usageSummary.remaining.toLocaleString()} / ${usageSummary.limit.toLocaleString()}`
                : 'Not provided'}
            </dd>
          </dl>
        )}
        <Link className="plan__cta" to="/subscription">View subscription details</Link>
      </article>
    </section>
  );
}

export default function Pricing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="page">
      <header className="pricing-hero">
        <span className="section__tag">Subscription</span>
        <h1 className="pricing-hero__title">PLAN <span>DETAILS</span></h1>
        <p className="pricing-hero__desc">
          Plan limits and subscription status are loaded from your account backend.
          Pricing is not available from the configured API.
        </p>
      </header>
      <section className="plans" aria-label="Available plans">
        {DUMMY_PLANS.map(plan => (
          <article key={plan.id} className={`plan plan--${plan.id}`}>
            <div className="plan__name">{plan.name}</div>
            <div className="plan__price">{plan.price}</div>
            <p className="plan__desc">{plan.desc}</p>
            <div className="plan__divider" />
            <ul>
              {plan.features.map(feature => <li key={feature}>{feature}</li>)}
            </ul>
            <Link className="plan__cta" to={isAuthenticated ? '/subscription' : '/register'}>
              {isAuthenticated ? 'Choose plan' : 'Get started'}
            </Link>
          </article>
        ))}
      </section>
      {isAuthenticated
        ? <SignedInPlan />
        : (
          <section className="plans" aria-label="Sign in to view your plan">
            <article className="plan">
              <p>Sign in to load your current plan and limits from the backend.</p>
              <Link className="plan__cta" to="/login">Sign in</Link>
            </article>
          </section>
        )}
    </div>
  );
}
