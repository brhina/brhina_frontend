import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { AppLayout } from '../layouts/AppLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { RootLayout } from '../layouts/RootLayout';
import { AuthGuard } from '../core/auth/guards/AuthGuard';
import { PermissionGuard } from '../core/auth/guards/PermissionGuard';
import { PERMISSIONS } from '../core/auth/permissions.constants';
import { Spinner } from '../shared/ui/spinner/Spinner';

function RouteHydrateFallback() {
  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center gap-3 bg-white dark:bg-slate-950"
      role="status"
      aria-label="Loading page"
    >
      <Spinner size="lg" />
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
        Loading&hellip;
      </p>
    </div>
  );
}

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    hydrateFallbackElement: <RouteHydrateFallback />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
      // Core Top-Level Pages
      { index: true, lazy: () => import('../pages/HomePage') },
      { path: 'about', lazy: () => import('../pages/AboutPage') },

      // Authenticated Member & Staff Portal
      {
        element: <AuthGuard />,
        children: [
          { path: 'dashboard', lazy: () => import('../pages/DashboardPage') },
          { path: 'notifications', lazy: () => import('../domains/notifications/presentation/pages/NotificationsPage') },
        ],
      },

      // Unified Domain Offerings & Management Pages
      { path: 'blog', lazy: () => import('../domains/blog/presentation/pages/BlogPage') },
      { path: 'blog/:slug', lazy: () => import('../domains/blog/presentation/pages/BlogPostPage') },
      { path: 'blog/category/:slug', lazy: () => import('../domains/blog/presentation/pages/BlogCategoryPage') },

      { path: 'services', lazy: () => import('../domains/services/presentation/pages/ServicesPage') },
      { path: 'services/:slug', lazy: () => import('../domains/services/presentation/pages/ServiceDetailPage') },

      { path: 'solutions', lazy: () => import('../domains/solutions/presentation/pages/SolutionsPage') },
      { path: 'solutions/:slug', lazy: () => import('../domains/solutions/presentation/pages/SolutionDetailPage') },

      { path: 'products', lazy: () => import('../domains/products/presentation/pages/ProductsPage') },
      { path: 'products/:slug', lazy: () => import('../domains/products/presentation/pages/ProductDetailPage') },

      { path: 'portfolio', lazy: () => import('../domains/portfolio/presentation/pages/PortfolioPage') },
      { path: 'portfolio/:slug', lazy: () => import('../domains/portfolio/presentation/pages/PortfolioItemPage') },

      { path: 'case-studies', lazy: () => import('../domains/case-studies/presentation/pages/CaseStudiesPage') },
      { path: 'case-studies/:slug', lazy: () => import('../domains/case-studies/presentation/pages/CaseStudyPage') },

      { path: 'testimonials', lazy: () => import('../domains/testimonials/presentation/pages/TestimonialsPage') },
      { path: 'leads', lazy: () => import('../domains/leads/presentation/pages/LeadsPage') },
      {
        element: <PermissionGuard permission={PERMISSIONS.LEADS_READ} />,
        children: [
          { path: 'leads/:id', lazy: () => import('../domains/leads/presentation/pages/LeadDetailPage') },
        ],
      },

      { path: 'consultations', lazy: () => import('../domains/consultations/presentation/pages/ConsultationsPage') },
      { path: 'contact', lazy: () => import('../domains/contact/presentation/pages/ContactPage') },

      { path: 'careers', lazy: () => import('../domains/careers/presentation/pages/CareersPage') },
      { path: 'careers/:slug', lazy: () => import('../domains/careers/presentation/pages/JobPostingPage') },
      { path: 'applications', lazy: () => import('../domains/applications/presentation/pages/ApplicationsPage') },

      { path: 'newsletter', lazy: () => import('../domains/newsletter/presentation/pages/NewsletterPage') },
      { path: 'health', lazy: () => import('../domains/health/presentation/pages/HealthPage') },

      // Permission-Guarded Admin Consoles
      {
        element: <PermissionGuard permission={PERMISSIONS.ASSISTANT_READ} />,
        children: [
          { path: 'assistant/knowledge', lazy: () => import('../domains/assistant/presentation/pages/AdminAssistantPage') },
        ],
      },
      {
        element: <PermissionGuard permission={PERMISSIONS.MEDIA_READ} />,
        children: [
          { path: 'media', lazy: () => import('../domains/media/presentation/pages/MediaPage') },
        ],
      },
      {
        element: <PermissionGuard permission={PERMISSIONS.ANALYTICS_READ} />,
        children: [
          { path: 'analytics', lazy: () => import('../domains/analytics/presentation/pages/AnalyticsPage') },
        ],
      },
      {
        element: <PermissionGuard permission={PERMISSIONS.AUDIT_READ} />,
        children: [
          { path: 'audit', lazy: () => import('../domains/audit/presentation/pages/AuditPage') },
        ],
      },
      {
        element: <PermissionGuard permission={PERMISSIONS.SETTINGS_READ} />,
        children: [
          { path: 'settings', lazy: () => import('../domains/settings/presentation/pages/SettingsPage') },
        ],
      },
      {
        element: <PermissionGuard permission={PERMISSIONS.USERS_READ} />,
        children: [
          { path: 'users', lazy: () => import('../domains/users/presentation/pages/UsersPage') },
          { path: 'users/:id', lazy: () => import('../domains/users/presentation/pages/UserDetailPage') },
        ],
      },

      // Legal, Privacy & Security Compliance Routes
      { path: 'privacy-policy', lazy: () => import('../domains/legal/presentation/pages/PrivacyPolicyPage') },
      { path: 'privacy', element: <Navigate to="/privacy-policy" replace /> },
      { path: 'terms-of-service', lazy: () => import('../domains/legal/presentation/pages/TermsOfServicePage') },
      { path: 'terms', element: <Navigate to="/terms-of-service" replace /> },
      { path: 'cookie-policy', lazy: () => import('../domains/legal/presentation/pages/CookiePolicyPage') },
      { path: 'cookies', element: <Navigate to="/cookie-policy" replace /> },
      { path: 'security', lazy: () => import('../domains/legal/presentation/pages/SecurityPolicyPage') },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: 'login', lazy: () => import('../domains/auth/presentation/pages/LoginPage') },
      { path: 'newsletter/confirm', lazy: () => import('../domains/newsletter/presentation/pages/NewsletterActionPage') },
      { path: 'newsletter/unsubscribe', lazy: () => import('../domains/newsletter/presentation/pages/NewsletterActionPage') },
      { path: 'reset-password/:token?', lazy: () => import('../domains/auth/presentation/pages/ResetPasswordPage') },
    ],
  },
      {
        path: '*',
        lazy: () => import('../pages/NotFoundPage'),
      },
    ],
  },
];

export const router =
  typeof document !== 'undefined'
    ? createBrowserRouter(routes)
    : (null as unknown as ReturnType<typeof createBrowserRouter>);

export default router;
