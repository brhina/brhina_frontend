import { NavLink } from 'react-router';
import { useAuthStore } from '@/core/auth/auth.store';
import { useIsElevated } from '@/core/auth/useIsElevated';
import { useUIStore } from '@/core/stores/ui.store';
import { Badge } from '@/shared/ui/badge';
import { cn } from '@/shared/utils/cn';

export interface AdminBarProps {
  className?: string;
  /** Whether to render the standalone fixed trigger pill when minimized. */
  showMinimizedTrigger?: boolean;
}

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard', title: 'Open Executive Dashboard' },
  { to: '/leads', label: 'Leads', title: 'CRM Leads Pipeline' },
  { to: '/consultations', label: 'Consultations & Trainings', title: 'Appointments & Corporate Trainings' },
  { to: '/applications', label: 'Recruiting', title: 'Recruitment & Applications' },
  { to: '/newsletter', label: 'Newsletter', title: 'Audience & Newsletter Engine' },
  { to: '/media', label: 'Media', title: 'Open Media Library' },
  { to: '/analytics', label: 'Analytics', title: 'Performance Analytics' },
  { to: '/audit', label: 'Audit', title: 'Security Audit Log' },
  { to: '/health', label: 'Health', title: 'System Health & Services' },
  { to: '/assistant/knowledge', label: 'AI Knowledge', title: 'RAG Knowledge Base & Metrics' },
  { to: '/users', label: 'Users', title: 'Manage Team & Permissions' },
  { to: '/settings', label: 'Settings', title: 'System Settings' },
];

/**
 * Floating trigger pill that expands the minimized Administrative Control Bar.
 * Hidden below lg viewports where mobile navigation exposes admin controls.
 */
export function AdminBarCollapsedButton({ className }: { className?: string }) {
  const { user } = useAuthStore();
  const isElevated = useIsElevated();
  const { isEditMode, adminBarMinimized, setAdminBarMinimized } = useUIStore();

  if (!isElevated || !user || !adminBarMinimized) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => setAdminBarMinimized(false)}
      className={cn(
        'pointer-events-auto hidden lg:inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 px-4 text-xs font-semibold text-slate-800 shadow-lg shadow-slate-900/10 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-slate-50 hover:border-slate-300 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700/90 dark:bg-slate-900/95 dark:text-slate-100 dark:shadow-black/40 dark:hover:bg-slate-800 dark:hover:border-slate-600 cursor-pointer',
        className,
      )}
      title="Expand Administrative Control Bar"
      aria-expanded={false}
    >
      <span>Admin Bar</span>
      {isEditMode && (
        <Badge variant="brand" size="sm" className="ml-0.5 text-[10px]">
          Edit Mode
        </Badge>
      )}
    </button>
  );
}

/**
 * Administrative Control Toolbar & Sidebar.
 * Automatically mounts when an authenticated user has elevated privileges
 * (isAdmin or at least one explicit permission).
 * - On mobile/tablet (< lg): Hidden to eliminate viewport clutter (mobile drawer provides all admin actions).
 * - On desktop (lg+): Renders as a dedicated right-side sidebar.
 * All icons beside and within buttons have been removed for a clean, typographic interface.
 */
export function AdminBar({
  className = '',
  showMinimizedTrigger = true,
}: AdminBarProps) {
  const { user } = useAuthStore();
  const isElevated = useIsElevated();
  const {
    isEditMode,
    toggleEditMode,
    adminBarMinimized,
    setAdminBarMinimized,
  } = useUIStore();

  const isMinimized = Boolean(adminBarMinimized);
  const setIsMinimized = (minimized: boolean) => setAdminBarMinimized(minimized);

  if (!isElevated || !user) {
    return null;
  }

  const roleLabel = user.isAdmin ? 'Super Admin' : 'Staff Editor';

  // Minimized floating trigger pill (hidden on mobile, visible on lg+)
  if (isMinimized) {
    if (!showMinimizedTrigger) {
      return null;
    }

    return (
      <aside
        aria-label="Administrative controls collapsed"
        className="hidden lg:block fixed top-20 right-4 z-30 animate-in fade-in slide-in-from-top-2 duration-200"
      >
        <AdminBarCollapsedButton />
      </aside>
    );
  }

  return (
    <aside
      aria-label="Administrative toolbar"
      className={cn(
        // Hidden in mobile view (< lg), fixed right-side sidebar on desktop (lg+)
        'hidden lg:block lg:fixed lg:top-16 lg:right-0 lg:bottom-0 lg:h-[calc(100vh-4rem)] lg:w-64 lg:border-l border-slate-200 bg-white/95 text-slate-900 shadow-xl backdrop-blur-md overflow-y-auto z-30 dark:border-slate-800/80 dark:bg-slate-950/95 dark:text-slate-100 dark:shadow-2xl',
        className,
      )}
    >
      <div className="mx-auto flex w-full flex-col items-stretch gap-3 px-4 py-3 sm:px-6 lg:gap-5 lg:p-5 lg:h-full lg:max-w-none">
        {/* Section 1: Elevation Status */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800/80 lg:flex-col lg:items-stretch lg:gap-2 lg:pb-4">
          <div className="flex items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-2">
              <Badge
                variant="brand"
                size="sm"
                className="font-mono text-[10px] tracking-wide uppercase px-2 py-0.5"
              >
                {roleLabel}
              </Badge>
            </div>
            {/* Minimize Button */}
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              aria-label="Minimize administrative bar"
              className="inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
              title="Minimize Bar"
            >
              Minimize
            </button>
          </div>
        </div>

        {/* Section 2: Inline Edit Mode Control */}
        <div className="flex flex-col items-stretch gap-2 border-b border-slate-200 pb-3 dark:border-slate-800/80 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-stretch lg:gap-3 lg:pb-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Mode Controls
          </div>
          <button
            type="button"
            onClick={toggleEditMode}
            aria-pressed={isEditMode}
            className={cn(
              'flex items-center justify-center rounded-lg px-3 py-1.5 text-xs font-semibold transition-all w-full sm:w-auto lg:w-full lg:py-2 cursor-pointer',
              isEditMode
                ? 'bg-brand-500/15 text-brand-700 ring-1 ring-brand-500/40 shadow-inner dark:bg-brand-500/20 dark:text-brand-300 dark:ring-brand-500/50'
                : 'border border-slate-200 bg-slate-100/80 text-slate-700 hover:bg-slate-200 hover:text-slate-900 dark:border-transparent dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
            )}
            title={isEditMode ? 'Exit inline edit mode' : 'Enable inline edit mode'}
          >
            {isEditMode ? (
              <span>
                Edit Mode: <strong className="text-brand-700 dark:text-brand-300">ON</strong>
              </span>
            ) : (
              <span>
                Edit Mode: <span className="text-slate-500 dark:text-slate-400">OFF</span>
              </span>
            )}
          </button>
        </div>

        {/* Section 3: Quick Action Links (Stacked vertically, never side-by-side) */}
        <div className="flex flex-col items-stretch gap-1.5 w-full">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Quick Access
          </div>
          <div className="flex flex-col items-stretch w-full gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-start w-full rounded-md px-3 py-1.5 lg:py-2 text-xs transition-colors',
                    isActive
                      ? 'text-brand-600 dark:text-brand-400 font-semibold bg-brand-500/10 dark:bg-brand-950/40'
                      : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
                  )
                }
                title={link.title}
              >
                <span>{link.label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

export default AdminBar;
