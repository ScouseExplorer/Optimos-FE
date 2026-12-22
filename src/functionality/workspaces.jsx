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

  return null;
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
  const hasAccess = agencyOnly && featureEnabled;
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
            <p>Client workspaces require an active Agency subscription with the workspace entitlement enabled.</p>
            <Link className="workspaces-upgrade" to="/pricing">View Agency plan</Link>
          </section>
        )}

        {!isLoading && !error && hasAccess && (
          <>
            <div className="workspaces-summary">
              <article><span>Plan</span><strong>Agency</strong></article>
              <article><span>Workspace limit</span><strong>{workspaceLimit ?? 'Not provided'}</strong></article>
            </div>

            <section className="workspaces-empty">
              <h2>Workspace management is not connected</h2>
              <p>
                The backend has not exposed client workspace listing and management endpoints yet.
                No workspace count or sample client data is being shown.
              </p>
            </section>
          </>
        )}
      </main>
    </InternalAppShell>
  );
}
