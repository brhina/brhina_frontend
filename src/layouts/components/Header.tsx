import { Link, NavLink, useNavigate } from 'react-router';
import {
  Menu,
  LogOut,
  Briefcase,
  Bell,
} from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useIsElevated } from '@/core/auth/useIsElevated';
import { useUIStore } from '@/core/stores/ui.store';
import { Avatar } from '@/shared/ui/avatar';
import { Dropdown, type DropdownItem } from '@/shared/ui/dropdown';
import { NotificationBell } from '@/domains/notifications/presentation/components/NotificationBell';
import { useCompanySettings } from '@/domains/settings/application/use-cases/usePublicSettings';
import { PublicContactDropdown } from './PublicContactDropdown';
import { ThemeToggle } from './ThemeToggle';
import { cn } from '@/shared/utils/cn';

export interface HeaderProps {
  className?: string;
}

interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Services', href: '/services' },
  { label: 'Products', href: '/products' },
  { label: 'Case Studies', href: '/case-studies' },
  { label: 'Blog', href: '/blog' },
  { label: 'Careers', href: '/careers' },
  { label: 'About', href: '/about' },
];

export function Header({ className = '' }: HeaderProps) {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();
  const isElevated = useIsElevated();
  const { toggleSidebar, adminBarMinimized } = useUIStore();
  const { company } = useCompanySettings();
  const hasLeftAdminSidebar = isElevated && !adminBarMinimized;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // User menu in header: For admins, all management routes are accessed directly in the AdminBar,
  // so the header dropdown does not duplicate AdminBar routes.
  const userDropdownItems: DropdownItem[] = [
    {
      id: 'header-info',
      label: (
        <div className="px-2 py-1.5 text-left border-b border-concrete-200 dark:border-carbon-800 pb-2 mb-1">
          <p className="text-xs font-semibold text-carbon-950 dark:text-white truncate">
            {user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Authenticated User'}
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.04em] text-graphite-500 dark:text-zinc-400 truncate mt-0.5">
            {user?.isAdmin ? 'Super Admin' : isElevated ? 'Staff Editor' : 'User'}
          </p>
          <p className="text-[11px] text-graphite-500 dark:text-zinc-400 truncate">
            {user?.email}
          </p>
        </div>
      ),
      disabled: true,
    },
    ...(!isElevated
      ? [
          {
            id: 'applications',
            label: 'Candidate Status Portal',
            icon: <Briefcase className="h-4 w-4 text-brand-500 dark:text-brand-400" />,
            onClick: () => navigate('/applications'),
          },
        ]
      : []),
    {
      id: 'notifications',
      label: 'Notifications Center',
      icon: <Bell className="h-4 w-4 text-brand-500 dark:text-brand-400" />,
      onClick: () => navigate('/notifications'),
    },
    {
      divider: true,
      label: '',
    },
    {
      id: 'logout',
      label: 'Sign Out',
      icon: <LogOut className="h-4 w-4 text-red-500 dark:text-red-400" />,
      destructive: true,
      onClick: handleLogout,
    },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full border-b border-concrete-200 bg-white/95 backdrop-blur-md transition-colors dark:border-carbon-800 dark:bg-carbon-950/95',
        className,
      )}
    >
      <div className="mx-auto flex h-[72px] w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 xl:px-16">
        {/* Brand Logo & Name (owned by the left Carbon Sidebar on lg+ when expanded) */}
        <Link
          to="/"
          className={cn(
            'group flex items-center gap-2.5 transition-transform hover:scale-[1.01] shrink-0',
            hasLeftAdminSidebar && 'lg:hidden',
          )}
          aria-label="Veyroo Tech Homepage"
        >
          <img
            src="/veyroo.png"
            alt="Veyroo Tech Logo"
            className="h-8 w-8 object-contain shrink-0 transition-transform group-hover:scale-105"
            width={32}
            height={32}
          />
          <div className="flex flex-col min-w-0">
            <span className="font-display text-base font-extrabold tracking-tight text-carbon-950 dark:text-white leading-none">
              VEYROO<span className="text-brand-600 dark:text-brand-400 ml-1">TECH</span>
            </span>
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-graphite-500 dark:text-zinc-400 mt-1 hidden truncate sm:block sm:max-w-[185px]">
              {company?.tagline || 'Engineering Digital Mastery'}
            </span>
          </div>
        </Link>

        {/* Centered Desktop Navigation Links (Doop SiteHeader) */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center justify-center gap-5 xl:gap-8 lg:flex min-w-0 py-1"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  'text-sm whitespace-nowrap transition-colors hover:text-carbon-950 dark:hover:text-white inline-flex items-center gap-1 shrink-0 py-1 border-b-2',
                  isActive
                    ? 'text-brand-700 dark:text-brand-400 font-semibold border-brand-600 dark:border-brand-400'
                    : 'text-graphite-600 dark:text-zinc-300 font-medium border-transparent',
                )
              }
            >
              <span>{item.label}</span>
              {item.badge && (
                <span className="rounded-full bg-brand-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-400">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Theme switcher (hidden in mobile view, visible on desktop) */}
          <ThemeToggle className="hidden lg:inline-block" />

          {/* Notification bell for authenticated users (hidden in mobile view, visible on desktop) */}
          {isAuthenticated && <NotificationBell className="hidden lg:inline-block" />}

          {/* User authentication status */}
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              {!isElevated && <PublicContactDropdown />}
              <Dropdown
                trigger={
                  <button
                    type="button"
                    className="flex items-center justify-center rounded-full p-1 text-xs font-semibold text-carbon-950 hover:bg-concrete-100 ring-1 ring-concrete-200 hover:ring-brand-500/60 dark:text-zinc-100 dark:hover:bg-carbon-800 dark:ring-carbon-800 dark:hover:ring-brand-400/60 transition-all focus:outline-none cursor-pointer"
                    aria-label="Open user profile menu"
                  >
                    <Avatar
                      name={user.fullName || user.email}
                      src={user.avatar}
                      size="sm"
                    />
                  </button>
                }
                items={userDropdownItems}
                align="right"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="hidden text-sm font-medium text-graphite-600 hover:text-carbon-950 dark:text-zinc-300 dark:hover:text-white sm:inline-block transition-colors px-2 py-1"
              >
                Sign In
              </Link>
              <PublicContactDropdown />
            </div>
          )}

          {/* Mobile hamburger menu button */}
          <button
            type="button"
            onClick={toggleSidebar}
            className="rounded-[10px] p-2 text-graphite-600 hover:bg-concrete-100 hover:text-carbon-950 dark:text-zinc-300 dark:hover:bg-carbon-800 dark:hover:text-white lg:hidden transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
            aria-label="Open mobile navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
