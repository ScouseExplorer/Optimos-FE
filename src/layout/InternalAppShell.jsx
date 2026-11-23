import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChartLine,
  LayoutGrid,
  Menu,
  MessageCircle,
  Settings,
  User,
  X,
  CalendarDays,
  Wallet,
  Briefcase,
  MessageSquare,
  FileText,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useSubscriptionData } from '../subscription/useSubscriptionData';
import './internal-app-shell.css';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', route: '/dashboard', previewRoute: '/dashboard-preview', icon: LayoutGrid },
  { id: 'profile', label: 'Profile', route: '/funchome', previewRoute: '/dashboard-preview?view=profile', icon: User },
  { id: 'content', label: 'Content', route: '/contentscheduler', previewRoute: '/dashboard-preview?view=content', icon: CalendarDays, badge: '3' },
  { id: 'analytics', label: 'Analytics', route: '/dashboard', previewRoute: '/dashboard-preview?view=analytics', icon: ChartLine },
  { id: 'aichat', label: 'AI Chat', route: '/aichat', previewRoute: '/dashboard-preview?view=aichat', icon: MessageCircle },
  { id: 'experiences', label: 'Experiences', route: '/experiences', previewRoute: '/dashboard-preview?view=experiences', icon: Briefcase },
  { id: 'opinions', label: 'Opinions', route: '/opinions', previewRoute: '/dashboard-preview?view=opinions', icon: MessageSquare },
  { id: 'posts', label: 'Posts', route: '/posts', previewRoute: '/dashboard-preview?view=posts', icon: FileText },
  { id: 'credits', label: 'Credits', route: '/credits', previewRoute: '/dashboard-preview?view=credits', icon: Wallet },
  { id: 'usage', label: 'Usage', route: '/usage', previewRoute: '/dashboard-preview?view=usage', icon: ChartLine },
  { id: 'subscription', label: 'Subscription', route: '/subscription', previewRoute: '/dashboard-preview?view=subscription', icon: Wallet },
  { id: 'workspaces', label: 'Client Workspaces', route: '/workspaces', previewRoute: '/dashboard-preview?view=workspaces', icon: Briefcase, entitlementKey: 'client_workspaces' },
  { id: 'settings', label: 'Settings', route: '/settings', previewRoute: '/dashboard-preview?view=settings', icon: Settings },
];

function SidebarLinks({ activeNav, onNavigate, preview = false, canUseFeature = () => false }) {
  return (
    <nav className="internal-shell__nav" aria-label="App navigation">
      {NAV_ITEMS.map(item => {
        const Icon = item.icon;
        const locked = !preview && item.entitlementKey && !canUseFeature(item.entitlementKey);
        return (
          <Link
            key={item.id}
            to={locked ? '/subscription' : (preview ? item.previewRoute : item.route)}
            className={`internal-shell__nav-link${activeNav === item.id ? ' internal-shell__nav-link--active' : ''}`}
            onClick={onNavigate}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{item.label}</span>
            {locked && <span className="internal-shell__badge">Agency</span>}
            {!locked && item.badge && <span className="internal-shell__badge">{item.badge}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export default function InternalAppShell({ title, activeNav, children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, isAuthenticated } = useAuth();
  const preview = !isAuthenticated;
  const { canUseFeature } = useSubscriptionData(isAuthenticated);

  const resolvedTitle = useMemo(() => {
    if (title) return title;
    const current = NAV_ITEMS.find(item => item.route === location.pathname);
    return current?.label || 'Workspace';
  }, [location.pathname, title]);

  return (
    <div className="internal-shell">
      <aside className="internal-shell__sidebar">
        <Link to="/" className="internal-shell__logo" aria-label="Go to marketing home">
          <span className="internal-shell__logo-mark">LX</span>
          <span className="internal-shell__logo-text">OPTIMOS</span>
        </Link>
        <SidebarLinks activeNav={activeNav} preview={preview} canUseFeature={canUseFeature} />
      </aside>

      <div className="internal-shell__main-wrap">
        <header className="internal-shell__topbar">
          <button
            type="button"
            className="internal-shell__menu-btn"
            aria-label="Open navigation"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={18} />
          </button>

          <h1>{resolvedTitle}</h1>

          <div className="internal-shell__topbar-actions">
            <Link to={isAuthenticated ? '/dashboard' : '/dashboard-preview'} className="internal-shell__dashboard-link">
              Dashboard
            </Link>
            {isAuthenticated ? (
              <button
                type="button"
                className="internal-shell__logout-btn"
                onClick={async () => {
                  await logout();
                  navigate('/login', { replace: true });
                }}
              >
                Logout
              </button>
            ) : (
              <Link to="/register" className="internal-shell__dashboard-link">
                Get started
              </Link>
            )}
            <button type="button" className="internal-shell__icon-btn" aria-label="Notifications">
              <Bell size={16} />
              <span className="internal-shell__notif-dot" />
            </button>
            <div className="internal-shell__avatar" aria-hidden="true">AM</div>
          </div>
        </header>

        <div className="internal-shell__content">{children}</div>
      </div>

      <div
        className={`internal-shell__backdrop${drawerOpen ? ' internal-shell__backdrop--open' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />

      <aside className={`internal-shell__drawer${drawerOpen ? ' internal-shell__drawer--open' : ''}`}>
        <div className="internal-shell__drawer-top">
          <span>Navigation</span>
          <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close navigation">
            <X size={16} />
          </button>
        </div>
        <SidebarLinks activeNav={activeNav} preview={preview} canUseFeature={canUseFeature} onNavigate={() => setDrawerOpen(false)} />
      </aside>
    </div>
  );
}
