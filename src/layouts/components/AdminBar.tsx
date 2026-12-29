import { useContext } from 'react';
import { QueryClientContext } from '@tanstack/react-query';
import { Link, NavLink, useLocation } from 'react-router';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useIsElevated } from '@/core/auth/useIsElevated';
import { useUIStore } from '@/core/stores/ui.store';
import { useConsultations } from '@/domains/consultations/application/use-cases/useConsultations';
import { useLeads } from '@/domains/leads/application/use-cases/useLeads';
import { useApplications } from '@/domains/applications/application/use-cases/useApplications';
import { cn } from '@/shared/utils/cn';

export interface AdminBarProps {
  className?: string;
  /** Whether to render the standalone fixed button when minimized. */
  showMinimizedTrigger?: boolean;
}

interface SidebarLinkItem {
  to: string;
  label: string;
  title: string;
  matchPrefixes?: string[];
  badgeKey?: 'consultations' | 'leads' | 'applications';
  adminOnly?: boolean;
}

interface SidebarGroup {
  label: string;
  links: SidebarLinkItem[];
}

const NAV_GROUPS: SidebarGroup[] = [
  {
    label: 'WORKSPACE',
    links: [
      { to: '/dashboard', label: 'Overview', title: 'Operations Overview' },
      {
        to: '/consultations',
        label: 'Consultations',
        title: 'Consultations & Corporate Trainings',
        badgeKey: 'consultations',
      },
      {
        to: '/leads',
        label: 'Leads & Scoping',
        title: 'CRM Leads Pipeline',
        badgeKey: 'leads',
      },
      {
        to: '/applications',
        label: 'Applications',
        title: 'Recruitment & Applications',
        badgeKey: 'applications',
      },
      { to: '/analytics', label: 'Analytics', title: 'Performance Analytics' },
    ],
  },
  {
    label: 'CONTENT & OPS',
    links: [
      { to: '/newsletter', label: 'Newsletter', title: 'Audience & Newsletter Engine' },
      { to: '/media', label: 'Media', title: 'Open Media Library' },
      { to: '/assistant/knowledge', label: 'AI Knowledge', title: 'RAG Knowledge Base & Metrics' },
      { to: '/users', label: 'Users', title: 'Manage Team & Permissions' },
      { to: '/settings', label: 'Settings & Pages', title: 'System Settings & Content' },
      { to: '/health', label: 'Health', title: 'System Health & Services', adminOnly: true },
      { to: '/audit', label: 'Audit Log', title: 'Security Audit Log' },
    ],
  },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || '').trim();
  if (source) {
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }
  return (email || 'VT').slice(0, 2).toUpperCase();
}

/**
 * Floating button on the top-left that expands the minimized Administrative Sidebar.
 * Hidden below lg viewports where mobile navigation exposes admin controls.
 */
export function AdminBarCollapsedButton({ className }: { className?: string }) {
  const { user } = useAuthStore();
  const isElevated = useIsElevated();
  const { adminBarMinimized, setAdminBarMinimized } = useUIStore();

  if (!isElevated || !user || !adminBarMinimized) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => setAdminBarMinimized(false)}
      className={cn(
        'pointer-events-auto hidden lg:inline-flex size-9 items-center justify-center rounded-full border border-carbon-800 bg-carbon-950 text-zinc-100 shadow-lg shadow-black/25 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-carbon-900 hover:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer',
        className,
      )}
      title="Expand Administrative Sidebar"
      aria-label="Expand Admin Bar"
      aria-expanded={false}
    >
      <PanelLeftOpen aria-hidden="true" className="size-4" />
    </button>
  );
}

interface SidebarCounts {
  consultations?: number;
  leads?: number;
  applications?: number;
}

function AdminBarShell({
  className = '',
  showMinimizedTrigger = true,
  counts = {},
}: AdminBarProps & { counts?: SidebarCounts }) {
  const { user } = useAuthStore();
  const isElevated = useIsElevated();
  const { adminBarMinimized, setAdminBarMinimized } = useUIStore();
  const location = useLocation();

  const isMinimized = Boolean(adminBarMinimized);
  const setIsMinimized = (minimized: boolean) => setAdminBarMinimized(minimized);

  if (!isElevated || !user) {
    return null;
  }

  if (isMinimized) {
    if (!showMinimizedTrigger) {
      return null;
    }

    return (
      <aside
        aria-label="Administrative controls collapsed"
        className="hidden lg:block fixed top-20 left-4 z-30 animate-in fade-in slide-in-from-top-2 duration-200"
      >
        <AdminBarCollapsedButton />
      </aside>
    );
  }

  const displayName =
    user.fullName ||
    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    user.email;
  const initials = getInitials(displayName, user.email);
  const roleLabel = user.isAdmin ? 'SUPER ADMIN' : 'STAFF EDITOR';

  return (
    <aside
      aria-label="Administrative toolbar"
      className={cn(
        'hidden lg:flex lg:flex-col lg:fixed lg:top-0 lg:left-0 lg:bottom-0 lg:h-screen lg:w-[248px] lg:border-r border-carbon-800 bg-carbon-950 text-white overflow-hidden z-40',
        className,
      )}
    >
      {/* Fixed Top Brand Header + Collapse Control */}
      <div className="shrink-0 flex items-center justify-between px-6 pt-6 pb-4 border-b border-carbon-800/80">
        <Link
          to="/"
          className="flex items-center gap-2.5 min-w-0 group"
          aria-label="Veyroo Tech Homepage"
        >
          <img
            src="/veyroo.png"
            alt="VT"
            className="h-7 w-7 object-contain shrink-0 transition-transform group-hover:scale-105"
            width={28}
            height={28}
          />
          <span className="font-display text-[15px] font-bold tracking-tight text-white truncate">
            VEYROO <span className="text-brand-600">TECH</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setIsMinimized(true)}
          aria-label="Minimize administrative bar"
          className="inline-flex rounded-[8px] p-1.5 text-zinc-400 hover:bg-carbon-900 hover:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer shrink-0"
          title="Minimize Sidebar"
        >
          <PanelLeftClose aria-hidden="true" className="size-4" />
        </button>
      </div>

      {/* Scrollable Grouped Navigation Sections */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-5">
        <nav aria-label="Admin workspace navigation" className="flex flex-col gap-7">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <div className="font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-zinc-500 px-3 pb-1.5">
                {group.label}
              </div>
              {group.links
                .filter((link) => !link.adminOnly || user.isAdmin)
                .map((link) => {
                const count = link.badgeKey ? counts[link.badgeKey] : undefined;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    title={link.title}
                    className={({ isActive }) => {
                      const matchesPrefix = link.matchPrefixes?.some((prefix) =>
                        location.pathname.startsWith(prefix),
                      );
                      const active = isActive || Boolean(matchesPrefix);
                      return cn(
                        'flex items-center justify-between w-full rounded-[8px] px-3 py-[9px] text-[13px] transition-colors border',
                        active
                          ? 'bg-carbon-900 border-carbon-800 text-white font-semibold'
                          : 'font-medium text-zinc-400 border-transparent hover:bg-carbon-900/70 hover:text-zinc-100',
                      );
                    }}
                  >
                    {({ isActive }) => {
                      const matchesPrefix = link.matchPrefixes?.some((prefix) =>
                        location.pathname.startsWith(prefix),
                      );
                      const active = isActive || Boolean(matchesPrefix);
                      return (
                        <>
                          <span className="truncate">{link.label}</span>
                          {active ? (
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-brand-600 shrink-0"
                              aria-hidden="true"
                            />
                          ) : typeof count === 'number' && count > 0 ? (
                            <span
                              className={cn(
                                'font-mono text-[10px] shrink-0',
                                link.badgeKey === 'consultations'
                                  ? 'text-brand-300'
                                  : 'text-zinc-400',
                              )}
                            >
                              {count}
                            </span>
                          ) : null}
                        </>
                      );
                    }}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Fixed Bottom Operator Profile Card */}
      <div className="shrink-0 px-4 pt-3 pb-5 border-t border-carbon-800/80 bg-carbon-950">
        <div className="rounded-[12px] bg-carbon-900 border border-carbon-800 p-3 flex items-center gap-2.5">
          <div
            className="h-8 w-8 rounded-full bg-brand-600 flex items-center justify-center font-display text-xs font-bold text-white shrink-0"
            aria-hidden="true"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{displayName}</div>
            <div className="font-mono text-[10px] text-zinc-400 uppercase tracking-[0.04em] truncate">
              {roleLabel}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function AdminBarConnected(props: AdminBarProps) {
  const { user } = useAuthStore();
  const isElevated = useIsElevated();
  const { adminBarMinimized } = useUIStore();

  const shouldFetch = Boolean(isElevated && user && !adminBarMinimized);
  const canReadConsultations = Boolean(
    shouldFetch && (user?.isAdmin || user?.permissions?.includes('consultations:read')),
  );
  const canReadLeads = Boolean(
    shouldFetch && (user?.isAdmin || user?.permissions?.includes('leads:read')),
  );
  const canReadApps = Boolean(
    shouldFetch && (user?.isAdmin || user?.permissions?.includes('applications:read')),
  );

  const { data: consultationsData } = useConsultations({
    isAdminView: true,
    scope: 'children',
    limit: 1,
    enabled: canReadConsultations,
  });
  const { data: leadsData } = useLeads({ limit: 1 }, { enabled: canReadLeads });
  const { data: appsData } = useApplications({ limit: 1 }, { enabled: canReadApps });

  return (
    <AdminBarShell
      {...props}
      counts={{
        consultations: consultationsData?.total,
        leads: leadsData?.total,
        applications: appsData?.total,
      }}
    />
  );
}

/**
 * Administrative Left Carbon Sidebar (Veyroo Tech v2.0 — Doop Dashboard Design).
 * Automatically mounts when an authenticated user has elevated privileges
 * (isAdmin or at least one explicit permission).
 * - On mobile/tablet (< lg): Hidden to eliminate viewport clutter (mobile drawer provides all admin actions).
 * - On desktop (lg+): Renders as a dedicated dark carbon left-side sidebar matching the Doop design.
 */
export function AdminBar(props: AdminBarProps) {
  const queryClient = useContext(QueryClientContext);
  if (!queryClient) {
    return <AdminBarShell {...props} />;
  }
  return <AdminBarConnected {...props} />;
}

export default AdminBar;
