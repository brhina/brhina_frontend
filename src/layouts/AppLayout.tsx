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
 * The primary Brand Navigation Header (navbar) is full-width.
 * When AdminBar is active, it renders under the navbar (as a right sidebar on lg+).
 * The content area below the navbar is offset via lg:pr-64 to clear the sidebar.
 */
export function AppLayout({ className = '' }: AppLayoutProps) {
  const isElevated = useIsElevated();
  const { adminBarMinimized } = useUIStore();

  const hasRightAdminSidebar = isElevated && !adminBarMinimized;

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased selection:bg-brand-500/20 selection:text-brand-700 dark:bg-slate-950 dark:text-slate-100 dark:selection:text-brand-300',
        className,
      )}
    >
      {/* Primary Brand Navigation Header (Full Width) */}
      <Header />

      {/* Dynamic Administrative Control Bar (mounts under navbar) */}
      <AdminBar showMinimizedTrigger={false} />

      {/* Top-Right Floating Triggers (Veyroo AI launcher alongside minimized Admin Bar) */}
      <div
        className={cn(
          'pointer-events-none fixed top-20 z-30 flex items-center gap-2 right-4',
          hasRightAdminSidebar ? 'lg:right-72' : 'lg:right-6',
        )}
      >
        <AssistantWidget mode="launcher" />
        <AdminBarCollapsedButton />
      </div>

      {/* Page Content Shell below navbar (offset on lg when AdminBar sidebar is active) */}
      <div
        className={cn(
          'flex-1 flex flex-col w-full transition-[padding] duration-200',
          hasRightAdminSidebar && 'lg:pr-64',
        )}
      >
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
