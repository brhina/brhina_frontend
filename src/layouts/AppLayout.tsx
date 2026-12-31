import { Outlet } from 'react-router';
import { useIsElevated } from '@/core/auth/useIsElevated';
import { useUIStore } from '@/core/stores/ui.store';
import { AdminBar, AdminBarCollapsedButton } from './components/AdminBar';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { Footer } from './components/Footer';
import { BreadcrumbTrail } from './components/BreadcrumbTrail';
import { ToastContainer } from '@/shared/ui/toast';
import { CookieConsentBanner } from '@/domains/legal/presentation/components/CookieConsentBanner';
import { AssistantWidget } from '@/domains/assistant';
import { cn } from '@/shared/utils/cn';

export interface AppLayoutProps {
  className?: string;
}

/**
 * Universal Application Shell.
 * Unifies public visitors and authenticated administrators into a single, cohesive
 * interface layout.
 * When AdminBar is active on desktop (lg+), it renders as a full-height left sidebar
 * (248px wide) supporting both light and dark modes, while the right workspace
 * (header, content, footer) is offset via lg:pl-[248px].
 */
export function AppLayout({ className = '' }: AppLayoutProps) {
  const isElevated = useIsElevated();
  const { adminBarMinimized } = useUIStore();

  const hasLeftAdminSidebar = isElevated && !adminBarMinimized;

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col bg-concrete-100/40 text-carbon-950 antialiased selection:bg-brand-500/20 selection:text-brand-700 dark:bg-carbon-950 dark:text-zinc-100 dark:selection:text-brand-300',
        className,
      )}
    >
      {/* Left-Side Carbon Administrative Sidebar */}
      <AdminBar showMinimizedTrigger={false} />

      {/* Top-Left Floating Expand Trigger when Left Admin Sidebar is minimized */}
      <div className="pointer-events-none fixed top-20 z-30 left-4 lg:left-6 flex items-center">
        <AdminBarCollapsedButton />
      </div>

      {/* Top-Right Floating Veyroo AI Launcher */}
      <div className="pointer-events-none fixed top-20 z-30 right-4 lg:right-6 flex items-center gap-2">
        <AssistantWidget mode="launcher" />
      </div>

      {/* Workspace Shell (offset on lg when Left Admin Sidebar is active) */}
      <div
        className={cn(
          'flex-1 flex flex-col w-full transition-[padding] duration-200',
          hasLeftAdminSidebar && 'lg:pl-[248px]',
        )}
      >
        {/* Primary Brand Navigation Header */}
        <Header />

        {/* Dynamic Route Breadcrumb Trail (rendered on nested pages) */}
        <BreadcrumbTrail />

        {/* Main Content Router Outlet */}
        <main className="flex-1 flex flex-col w-full">
          <Outlet />
        </main>

        {/* Comprehensive Enterprise Footer */}
        <Footer />
      </div>

      {/* Mobile Drawer Navigation */}
      <Navigation />

      {/* Cookie Consent & Privacy Preferences Banner */}
      <CookieConsentBanner />

      {/* Veyroo AI Assistant Docked Chat Dialog */}
      <AssistantWidget mode="dialog" />

      {/* Global Toast Notifications Container */}
      <ToastContainer />
    </div>
  );
}

export default AppLayout;
