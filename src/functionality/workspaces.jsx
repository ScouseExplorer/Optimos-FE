import React from 'react';
import { Link } from 'react-router-dom';
import InternalAppShell from '../layout/InternalAppShell.jsx';
import { useSubscriptionData } from '../subscription/useSubscriptionData';
import './workspaces.css';

const readWorkspaceLimit = entitlements => {
  const values = [
    entitlements?.max_client_workspaces,
    entitlements?.client_workspace_limit,
    entitlements?.permitted_profiles,
  ];

  for (const value of values) {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed >= 0) return parsed;
  }

  return 5;
};

export default function WorkspacesPage() {
  const {
    tier,
    entitlements,
    canUseFeature,
    isLoading,
    error,
  } = useSubscriptionData();

  const agencyOnly = !isLoading && tier === 'agency';
  const featureEnabled = !isLoading && canUseFeature('client_workspaces');
  const hasAccess = agencyOnly || featureEnabled;
  const workspaceLimit = readWorkspaceLimit(entitlements);

  return (
    <InternalAppShell title="Client Workspaces" activeNav="workspaces">
      <main className="workspaces-page">
        <header className="workspaces-hero">
          <div>
            <p className="workspaces-kicker">Agency workspace</p>
            <h1>Client Workspaces</h1>
            <p>Manage separate client profiles and keep their content analysis organised.</p>
          </div>
          {hasAccess && <button type="button" className="workspaces-add" disabled>Create workspace</button>}
        </header>

        {isLoading && <p className="workspaces-state">Loading entitlement access...</p>}

        {!isLoading && error && (
          <section className="workspaces-state workspaces-state--error" role="alert">
            <h2>Unable to verify plan access</h2>
            <p>{error}</p>
            <Link to="/subscription">View subscription</Link>
          </section>
        )}

        {!isLoading && !error && !hasAccess && (
          <section className="workspaces-locked">
            <span>Agency plan required</span>
            <h2>Client workspaces are not included in the {tier || 'current'} plan.</h2>
            <p>Upgrade to Agency to create and manage up to {workspaceLimit} client workspaces.</p>
            <Link className="workspaces-upgrade" to="/pricing">View Agency plan</Link>
          </section>
        )}

        {!isLoading && !error && hasAccess && (
          <>
            <div className="workspaces-summary">
              <article><span>Plan</span><strong>Agency</strong></article>
              <article><span>Workspace limit</span><strong>{workspaceLimit}</strong></article>
              <article><span>Current workspaces</span><strong>0</strong></article>
            </div>

            <section className="workspaces-empty">
              <h2>No client workspaces yet</h2>
              <p>
                Workspace creation requires the backend client-workspace API. This screen will remain
                read-only until workspace records and team permissions are available.
              </p>
            </section>
          </>
        )}
      </main>
    </InternalAppShell>
  );
}
