import type { ReactNode } from 'react';
import { useLocation } from 'react-router';
import { useAuthStore } from '@/core/auth/auth.store';
import { useService } from '@/domains/services/application/use-cases/useService';
import { useConsultation } from '@/domains/consultations/application/use-cases/useConsultation';
import { Breadcrumb, type BreadcrumbItem } from '@/shared/ui/breadcrumb';

export interface BreadcrumbTrailProps {
  className?: string;
}

const SEGMENT_LABELS: Record<string, string> = {
  about: 'About Us',
  dashboard: 'Dashboard',
  blog: 'Blog',
  category: 'Category',
  services: 'Services',
  products: 'Products',
  'case-studies': 'Case Studies',
  testimonials: 'Testimonials',
  leads: 'Leads',
  consultations: 'Consultations',
  contact: 'Contact Us',
  careers: 'Careers',
  applications: 'Applications',
  newsletter: 'Newsletter',
  media: 'Media Assets',
  notifications: 'Notifications',
  analytics: 'Analytics',
  audit: 'Audit Log',
  settings: 'Settings',
  health: 'System Health',
  users: 'Team & Permissions',
  login: 'Sign In',
  'reset-password': 'Reset Password',
  'privacy-policy': 'Privacy Policy',
  privacy: 'Privacy Policy',
  'terms-of-service': 'Terms of Service',
  terms: 'Terms of Service',
  'cookie-policy': 'Cookie Policy',
  cookies: 'Cookie Policy',
  security: 'Security & Trust',
};

function formatSegment(segment: string): string {
  if (SEGMENT_LABELS[segment]) {
    return SEGMENT_LABELS[segment];
  }
  // Decode and capitalize hyphenated/underscored words
  try {
    const decoded = decodeURIComponent(segment);
    return decoded
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  } catch {
    return segment;
  }
}

// Share the detail page query so the original link can keep its slug.
function ServiceName({ slug }: { slug: string }) {
  return useService(slug).data?.name || 'Service details';
}

function ConsultationName({ id }: { id: string }) {
  const { user, hasPermission } = useAuthStore();
  const isStaff = Boolean(user?.isAdmin || hasPermission('consultations:read'));
  return useConsultation(id, { isAdminView: isStaff }).data?.displayTitle || 'Session details';
}

/**
 * Dynamic breadcrumb trail component that extracts route segments
 * from the active URL path and renders an accessible navigation trail.
 */
export function BreadcrumbTrail({ className = '' }: BreadcrumbTrailProps) {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  // Skip rendering on the root landing page and the flush Operations Overview dashboard
  if (segments.length === 0 || (segments.length === 1 && segments[0] === 'dashboard')) {
    return null;
  }

  const items: BreadcrumbItem[] = [];
  let currentPath = '';

  segments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    const isLast = index === segments.length - 1;

    let label: ReactNode = formatSegment(segment);
    if (isLast && index === 1 && segments[0] === 'services') {
      label = <ServiceName slug={segment} />;
    } else if (isLast && index === 1 && segments[0] === 'consultations') {
      label = <ConsultationName id={segment} />;
    }

    items.push({
      label,
      href: isLast ? undefined : currentPath,
    });
  });

  return (
    <div
      aria-label="Breadcrumb navigation wrapper"
      className={`max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4 pb-1 ${className}`}
    >
      <Breadcrumb items={items} />
    </div>
  );
}

export default BreadcrumbTrail;
