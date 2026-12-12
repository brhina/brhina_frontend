import { useSearchParams } from 'react-router';
import { useState } from 'react';
import { useAuthStore } from '@/core/auth/auth.store';
import { ContactForm } from '../components/ContactForm';
import { ContactTable } from '../components/ContactTable';
import { Badge } from '@/shared/ui/badge';
import { HeaderBanner } from '@/layouts/components';
import {
  useSocialLinks,
  useCompanySettings,
} from '@/domains/settings/application/use-cases/usePublicSettings';
import { useContactPageContent } from '@/domains/settings/application/use-cases/usePageContent';
import { SocialIcon } from '@/shared/ui/social/SocialIcon';
import { sanitizeHref } from '@/shared/utils/url';
import {
  Mail,
  MapPin,
  Clock,
  Phone,
} from 'lucide-react';

export function ContactPage() {
  const [params] = useSearchParams();
  const subject = params.get('subject')?.slice(0, 250);
  const { user, hasPermission } = useAuthStore();
  const canManage = Boolean(user?.isAdmin || hasPermission('contact:read'));

  const [activeView, setActiveView] = useState<'inbox' | 'form'>('inbox');

  const { company } = useCompanySettings();
  const { content: contactContent, isLoading: isLoadingSettings } = useContactPageContent();
  const socialLinks = useSocialLinks();

  const supportEmail = contactContent.supportEmail;
  const headquarters = contactContent.headquarters;
  const businessHours = contactContent.businessHours;
  const phoneNumber = company?.phone;

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <HeaderBanner
        isLoading={!canManage && isLoadingSettings}
        title={canManage ? 'Inquiries & Support Desk' : contactContent.title}
        description={
          canManage
            ? 'Triage incoming partnership requests, technical inquiries, and client collaborations with live status workflows.'
            : contactContent.description
        }
      />

      {/* AUTHORIZED STAFF INBOX CONTROLS */}
      {canManage && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Badge variant="brand" size="sm">
              Inbox Live
            </Badge>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Manage incoming communications or preview public submission form.
            </span>
          </div>

          {/* View Switcher: Inbox vs Public Form Preview */}
          <div className="flex items-center rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setActiveView('inbox')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeView === 'inbox'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Message Inbox
            </button>
            <button
              type="button"
              onClick={() => setActiveView('form')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeView === 'form'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Contact Form Preview
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {canManage && activeView === 'inbox' ? (
        <ContactTable />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Direct Channels Column */}
          <div className="space-y-4">
            <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                  Direct Inquiries
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                  Ask about services, prices or working together.
                </p>
              </div>
              <div className="text-sm font-semibold text-brand-600 dark:text-brand-400">
                <a href={`mailto:${supportEmail}`} className="hover:underline break-all">
                  {supportEmail}
                </a>
              </div>
            </div>

            {phoneNumber && (
              <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    Corporate Phone
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                    Direct line for client operations and inquiries:
                  </p>
                </div>
                <div className="text-sm font-semibold text-brand-600 dark:text-brand-400">
                  <a href={`tel:${phoneNumber.replace(/\s+/g, '')}`} className="hover:underline">
                    {phoneNumber}
                  </a>
                </div>
              </div>
            )}

            <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                  Engineering Hub
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1 font-medium">
                  {headquarters}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  Global remote distributed delivery across US, UK &amp; EMEA timezones.
                </p>
              </div>
            </div>

            <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                  Operating Hours
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1 font-medium">
                  {businessHours}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  If you have a support agreement, use the contact details in your plan.
                </p>
              </div>
            </div>

            {/* Social Networks Channel Card */}
            {socialLinks.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/90 space-y-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Connect Across Channels
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Follow our latest projects and company updates.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {socialLinks.map((link) => (
                    <a
                      key={link.key}
                      href={sanitizeHref(link.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:border-brand-500/50 hover:bg-white hover:text-brand-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-brand-400 transition-all cursor-pointer"
                      title={link.label}
                    >
                      <SocialIcon platform={link.platform} className="h-3.5 w-3.5 shrink-0" />
                      <span>{link.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Inquiry Form */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900/90 p-8 sm:p-10 rounded-2xl border border-slate-200 dark:border-slate-800">
            <ContactForm initialSubject={subject} />
          </div>
        </div>
      )}
    </div>
  );
}

export default ContactPage;
export { ContactPage as Component };
