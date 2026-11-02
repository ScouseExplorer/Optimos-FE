import React from 'react';
import { useNavigate } from 'react-router-dom';
import './onboarding.css';

const initialSteps = [
  { title: 'Review your profile', description: 'Confirm the account details returned by your backend.', accent: 'cyan' },
  { title: 'Check your plan', description: 'Review the subscription, entitlements, and limits returned for your account.', accent: 'violet' },
  { title: 'Create a post', description: 'Save a draft or schedule a post using the backend-connected scheduler.', accent: 'pink' },
];

const quickActions = [
  { title: 'Open AI assistant', detail: 'Generate content through the connected AI service.', path: '/aichat' },
  { title: 'View dashboard', detail: 'Review account, subscription, usage, and post data from the backend.', path: '/dashboard' },
  { title: 'Schedule content', detail: 'Create and manage posts stored by the backend.', path: '/contentscheduler' },
];

const highlights = [
  'Review the profile and settings returned for your account',
  'Generate content using the connected AI service',
  'Manage posts and review backend-provided usage',
];

export default function Onboarding() {
  const navigate = useNavigate();
  const steps = initialSteps;

  return (
    <div className="onboarding-page">
      <div className="onboarding-shell">
        <header className="onboarding-hero">
          <div className="onboarding-hero__content">
            <span className="onboarding-pill">New here? Start here</span>
            <h1>Welcome to your growth setup</h1>
            <p>
              In a few minutes, you can turn your profile into a smarter, more active presence with content,
              reach, and momentum built in.
            </p>

            <div className="onboarding-actions">
              <button className="btn-grad" onClick={() => navigate('/aichat')}>
                Launch AI assistant
              </button>
              <button className="btn-outline" onClick={() => navigate('/contentscheduler')}>
                Plan first post
              </button>
            </div>

            <div className="onboarding-highlights">
              {highlights.map((item) => (
                <div key={item} className="onboarding-highlight-item">{item}</div>
              ))}
            </div>
          </div>

          <div className="onboarding-card onboarding-card--highlight">
            <p className="onboarding-eyebrow">Suggested setup</p>

            <ul className="onboarding-checklist">
              {steps.map((step) => (
                <li key={step.title} className={`onboarding-step--${step.accent}`}>
                  <span className="check-pill">•</span>
                  <div>
                    <strong>{step.title}</strong>
                    <p>{step.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </header>

        <section className="onboarding-grid">
          <article className="onboarding-card">
            <div className="onboarding-card__header">
              <div>
                <p className="onboarding-eyebrow">Your next move</p>
                <h2>Pick your first win</h2>
              </div>
            </div>
            <div className="onboarding-tiles">
              {quickActions.map((action) => (
                <button key={action.title} className="onboarding-tile" onClick={() => navigate(action.path)}>
                  <strong>{action.title}</strong>
                  <span>{action.detail}</span>
                </button>
              ))}
            </div>
          </article>

          <article className="onboarding-card">
            <div className="onboarding-card__header">
              <div>
                <p className="onboarding-eyebrow">Why this works</p>
                <h2>Built for momentum</h2>
              </div>
            </div>
            <ul className="onboarding-feature-list">
              <li>Turn profile edits into a stronger first impression.</li>
              <li>Use AI to create content that sounds like you, not a template.</li>
              <li>Keep your schedule full so your growth stays consistent.</li>
            </ul>
          </article>
        </section>
      </div>
    </div>
  );
}
