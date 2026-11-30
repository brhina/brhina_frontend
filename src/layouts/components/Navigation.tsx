import { Link, NavLink, useNavigate } from 'react-router';
import {
  Briefcase,
  Layers,
  Package,
  FolderGit2,
  FileText,
  BookOpen,
  Info,
  Users2,
  MessageSquareQuote,
  Mail,
  LayoutDashboard,
  Settings as SettingsIcon,
  LogOut,
  Sparkles,
  Image as ImageIcon,
  Calendar,
  Shield,
  FileCheck,
  BarChart2,
  Activity,
  Bell,
  Scale,
  Cookie,
  Lock,
} from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useUIStore } from '@/core/stores/ui.store';
import { Drawer } from '@/shared/ui/drawer';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { ThemeToggle } from './ThemeToggle';
import { cn } from '@/shared/utils/cn';

export interface NavigationProps {
  className?: string;
}

interface NavGroup {
  title: string;
  items: {
    label: string;
    href: string;
    icon: typeof Briefcase;
    badge?: string;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Solutions & Offerings',
    items: [
      { label: 'Services', href: '/services', icon: Briefcase },
      { label: 'Solutions', href: '/solutions', icon: Layers },
      { label: 'Products', href: '/products', icon: Package },
      { label: 'Portfolio', href: '/portfolio', icon: FolderGit2 },
      { label: 'Case Studies', href: '/case-studies', icon: FileText },
    ],
  },
  {
    title: 'Inbound & Consultation',
    items: [
      { label: 'Consultations & Trainings', href: '/consultations', icon: Calendar },
      { label: 'Scope & Estimator', href: '/leads', icon: Sparkles },
      { label: 'Tech Radar Newsletter', href: '/newsletter', icon: Mail },
      { label: 'Direct Inquiry', href: '/contact', icon: Mail },
    ],
  },
  {
    title: 'Company & Talent',
    items: [
      { label: 'About Us', href: '/about', icon: Info },
      { label: 'Careers', href: '/careers', icon: Users2 },
      { label: 'Candidate Portal', href: '/applications', icon: FileCheck },
      { label: 'Engineering Blog', href: '/blog', icon: BookOpen },
      { label: 'Client Testimonials', href: '/testimonials', icon: MessageSquareQuote },
    ],
  },
  {
    title: 'Legal & Trust',
    items: [
      { label: 'Privacy Policy', href: '/privacy-policy', icon: Shield },
      { label: 'Terms of Service', href: '/terms-of-service', icon: Scale },
      { label: 'Cookie Policy', href: '/cookie-policy', icon: Cookie },
      { label: 'Security & Responsible Disclosure', href: '/security', icon: Lock },
    ],
  },
];

export function Navigation({ className = '' }: NavigationProps) {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { sidebarOpen, setSidebarOpen, isEditMode, toggleEditMode } =
    useUIStore();

  const handleClose = () => {
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    handleClose();
    logout();
    navigate('/');
  };

  const handleNavigate = (path: string) => {
    handleClose();
    navigate(path);
  };

  return (
    <Drawer
      isOpen={sidebarOpen}
      onClose={handleClose}
      size="sm"
      className={className}
      title={
        <div className="flex items-center gap-2">
          <img
            src="/veyroo.png"
            alt="Veyroo Tech Logo"
            className="h-7 w-7 object-contain shrink-0"
            width={28}
            height={28}
          />
          <span className="font-black text-slate-900 dark:text-white">
            VEYROO<span className="text-brand-500 ml-1">TECH</span>
          </span>
        </div>
      }
      footer={
        <div className="flex w-full flex-col gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Theme</span>
            <ThemeToggle variant="segmented" />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 pt-0.5">
            <span>Enterprise Engineering</span>
            <span>&copy; 2026 Veyroo Tech</span>
          </div>
        </div>
      }
    >
      <div className="space-y-6 py-2">
        {/* User Account / Identity Section if authenticated */}
        {isAuthenticated && user && (
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 dark:border-slate-800/80 dark:bg-slate-900/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {user.fullName || user.email}
              </span>
              <Badge variant="brand" size="sm">
                {user.isAdmin ? 'Admin' : 'Staff'}
              </Badge>
            </div>
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-1.5 pt-1 text-xs">
              <button
                type="button"
                onClick={() => handleNavigate('/dashboard')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-brand-500" />
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('/leads')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <Layers className="h-3.5 w-3.5 text-brand-500" />
                <span>CRM Leads</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('/consultations')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <Calendar className="h-3.5 w-3.5 text-brand-500" />
                <span>Consultations &amp; Trainings</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('/applications')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <Users2 className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                <span>Recruiting</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('/newsletter')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <Mail className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                <span>Newsletter</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('/users')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <Shield className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                <span>Team & RBAC</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('/media')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <ImageIcon className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                <span>Media</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('/analytics')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <BarChart2 className="h-3.5 w-3.5 text-brand-500" />
                <span>Analytics</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('/audit')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <FileText className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                <span>Audit Log</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('/health')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <Activity className="h-3.5 w-3.5 text-brand-500" />
                <span>Health</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('/settings')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <SettingsIcon className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('/notifications')}
                className="flex items-center gap-1.5 rounded-lg p-2 text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <Bell className="h-3.5 w-3.5 text-brand-500" />
                <span>Notifications</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 transition-colors text-left"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            {(user.isAdmin || (user.permissions && user.permissions.length > 0)) && (
              <button
                type="button"
                onClick={toggleEditMode}
                className={`mt-2 flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isEditMode
                    ? 'bg-brand-500/20 text-brand-700 dark:text-brand-300'
                    : 'bg-slate-200/50 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/60 dark:text-slate-300'
                }`}
              >
                <span>Edit Mode</span>
                <span className="font-semibold">{isEditMode ? 'ON' : 'OFF'}</span>
              </button>
            )}
          </div>
        )}

        {/* Grouped Navigation Links */}
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            <h3 className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {group.title}
            </h3>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const IconComponent = item.icon;
                return (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    onClick={handleClose}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors',
                        isActive
                          ? 'bg-brand-50 text-brand-600 font-semibold dark:bg-brand-950/40 dark:text-brand-400'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-850',
                      )
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      <IconComponent className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <Badge variant="brand" size="sm">
                        {item.badge}
                      </Badge>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}

        {/* Unauthenticated CTAs */}
        {!isAuthenticated && (
          <div className="space-y-2 pt-2">
            <Link to="/contact" onClick={handleClose} className="block">
              <Button variant="primary" size="md" className="w-full justify-center">
                <span>Start a Project</span>
              </Button>
            </Link>
            <Link to="/login" onClick={handleClose} className="block">
              <Button variant="outline" size="md" className="w-full justify-center">
                Sign In
              </Button>
            </Link>
          </div>
        )}
      </div>
    </Drawer>
  );
}

export default Navigation;
