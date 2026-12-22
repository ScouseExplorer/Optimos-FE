import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useSubscriptionData } from '../subscription/useSubscriptionData';
import './pricing.css';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    monthly: '0',
    annual: '0',
    desc: 'A basic starting point for exploring Optimos.',
    features: [],
    limits: 'Available features and usage limits depend on your account entitlements.',
  },
  {
    id: 'pro',
    name: 'Pro',
    monthly: '9.99',
    annual: '7.99',
    annualTotal: '£95.88/year',
    desc: 'For individuals starting to take LinkedIn seriously.',
    features: ['1 LinkedIn profile/workspace', 'Up to 30 posts analysed/month', 'Content effectiveness scoring', 'Hook and readability analysis', 'Basic engagement analytics', '30-day performance history'],
  },
  {
    id: 'growth',
    name: 'Growth',
    monthly: '24.99',
    annual: '19.99',
    annualTotal: '£239.88/year',
    desc: 'For serious creators, founders, and professionals building an audience.',
    popular: true,
    features: ['Everything in Pro', 'Up to 150 posts analysed/month', 'Advanced engagement intelligence', 'Topic and pattern discovery', 'Personalised recommendations', '12-month performance history', 'Exportable analytics reports'],
  },
  {
    id: 'agency',
    name: 'Agency',
    monthly: '79.99',
    annual: '63.99',
    annualTotal: '£767.88/year',
    desc: 'For agencies and consultants managing multiple client profiles.',
    features: ['Everything in Growth', 'Up to 5 client workspaces', 'Up to 750 posts analysed/month', 'Cross-client comparisons', 'White-label PDF reports', 'Team access for up to 3 users', 'Priority support'],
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
  const [annualBilling, setAnnualBilling] = useState(false);

  return (
    <div className="page">
      <header className="pricing-hero">
        <span className="section__tag">Simple, transparent pricing</span>
        <h1 className="pricing-hero__title">Choose your <span>growth plan.</span></h1>
        <p className="pricing-hero__desc">
          Proposed GBP launch prices. Select a plan and continue to create or sign in to your account.
        </p>
        <div className="billing-toggle" aria-label="Billing period">
          <button type="button" className={!annualBilling ? 'billing-toggle__option billing-toggle__option--active' : 'billing-toggle__option'} onClick={() => setAnnualBilling(false)}>Monthly</button>
          <button type="button" className={annualBilling ? 'billing-toggle__option billing-toggle__option--active' : 'billing-toggle__option'} onClick={() => setAnnualBilling(true)}>Annual</button>
          <span className="save-badge">Save ~20%</span>
        </div>
      </header>
      <section className="plans" aria-label="Available plans">
        {PLANS.map(plan => (
          <article key={plan.id} className={`plan plan--${plan.id}`}>
            {plan.popular && <span className="popular-badge">Most popular</span>}
            <div className="plan__name">{plan.name}</div>
            <div className="plan__price">
              <span className="price__currency">£</span>
              <strong className="price__amount">{annualBilling ? plan.annual : plan.monthly}</strong>
              <span className="price__period">/month</span>
            </div>
            {annualBilling && plan.annualTotal && <p className="annual-total">{plan.annualTotal}, billed annually upfront</p>}
            <p className="plan__desc">{plan.desc}</p>
            <div className="plan__divider" />
            <ul className="plan__features">
              {plan.features.map(feature => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}
            </ul>
            <p className="plan__limits">{plan.limits || 'Usage limits apply. When a limit is reached, you can wait for the next billing period or upgrade.'}</p>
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
