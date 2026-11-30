import { Link } from 'react-router';
import { Activity } from 'lucide-react';
import { usePublicSettings } from '@/domains/settings/application/use-cases/usePublicSettings';
import { useFooterContent } from '@/domains/settings/application/use-cases/usePageContent';
import { SocialIcon } from '@/shared/ui/social/SocialIcon';
import { useConsentStore } from '@/core/consent/consent.store';
import { sanitizeHref } from '@/shared/utils/url';
import { cn } from '@/shared/utils/cn';

export interface FooterProps {
  className?: string;
}

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({ className = '' }: FooterProps) {
  const { socialLinks } = usePublicSettings();
  const { content } = useFooterContent();
  const openConsentPreferences = useConsentStore((s) => s.openPreferences);

  return (
    <footer
      className={cn(
        'w-full border-t border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400',
        className,
      )}
    >
      <div className="max-w-7xl mx-auto w-full px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand & Overview Column */}
          <div className="col-span-2 md:col-span-1 lg:col-span-2 space-y-4">
            <Link
              to="/"
              className="flex items-center gap-2.5"
              aria-label={`${content.name} Homepage`}
            >
              <img
                src="/veyroo.png"
                alt={`${content.name} Logo`}
                className="h-8 w-8 object-contain shrink-0"
                width={32}
                height={32}
              />
              <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                VEYROO<span className="text-brand-500 ml-1">TECH</span>
              </span>
            </Link>

            <p className="text-sm leading-relaxed max-w-sm text-slate-600 dark:text-slate-400">
              {content.description || content.tagline}
            </p>

            {/* System Health Badge */}
            <div className="pt-2">
              <Link
                to="/health"
                className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600 transition-colors hover:bg-brand-500/20 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-400 dark:hover:bg-brand-500/25"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
                </span>
                <Activity className="h-3.5 w-3.5 text-brand-500 dark:text-brand-400" />
                <span>All Systems Operational</span>
              </Link>
            </div>
          </div>

          {/* Solutions & Offerings */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Offerings
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/services" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Engineering Services
                </Link>
              </li>
              <li>
                <Link to="/solutions" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Enterprise Solutions
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Proprietary Products
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Engineering Portfolio
                </Link>
              </li>
              <li>
                <Link to="/case-studies" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Case Studies
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Culture */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Company
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  {content.aboutLinkLabel}
                </Link>
              </li>
              <li>
                <Link to="/careers" className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors">
                  <span>Careers</span>
                  <span className="text-[10px] font-semibold text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-950/60 px-1.5 py-0.5 rounded border border-brand-200/80 dark:border-brand-800">Hiring</span>
                </Link>
              </li>
              <li>
                <Link to="/applications" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Candidate Status Portal
                </Link>
              </li>
              <li>
                <Link to="/testimonials" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Client Endorsements
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Engineering Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Engage & Inquire */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Engage
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/consultations" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Book Technical Consultation
                </Link>
              </li>
              <li>
                <Link to="/leads" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Scope &amp; Budget Estimator
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Contact Leadership
                </Link>
              </li>
              <li>
                <Link to="/newsletter" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  Tech Radar Newsletter
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Legal & Dynamic Social Icons */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 dark:border-slate-800 md:flex-row">
          <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-left">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              &copy; {CURRENT_YEAR} {content.name}. All rights reserved.
            </p>
            <nav
              aria-label="Legal policies"
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 md:justify-start"
            >
              <Link
                to="/privacy-policy"
                className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms-of-service"
                className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                to="/cookie-policy"
                className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
              >
                Cookie Policy
              </Link>
              <Link
                to="/security"
                className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
              >
                Security
              </Link>
              <button
                type="button"
                onClick={openConsentPreferences}
                className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors cursor-pointer"
              >
                Cookie Preferences
              </button>
            </nav>
          </div>

          {/* Dynamically configured social links from settings */}
          <div className="flex items-center gap-6">
            {socialLinks.map((link) => (
              <a
                key={link.key}
                href={sanitizeHref(link.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                aria-label={link.label}
                title={link.label}
              >
                <SocialIcon platform={link.platform} className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
