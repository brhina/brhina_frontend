import { Link } from 'react-router';
import { Activity } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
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
  const { user, isAuthenticated } = useAuthStore();
  const isAdmin = Boolean(isAuthenticated && user?.isAdmin);
  const { socialLinks } = usePublicSettings();
  const { content } = useFooterContent();
  const openConsentPreferences = useConsentStore((s) => s.openPreferences);

  return (
    <footer
      className={cn(
        'w-full border-t border-concrete-200 bg-concrete-100 text-graphite-600 dark:border-carbon-800 dark:bg-carbon-950 dark:text-slate-400',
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
              <span className="font-display text-lg font-extrabold tracking-tight text-carbon-950 dark:text-white">
                VEYROO<span className="text-brand-600 dark:text-brand-400 ml-1">TECH</span>
              </span>
            </Link>

            <p className="text-sm leading-relaxed max-w-sm text-graphite-600 dark:text-slate-400">
              {content.description || content.tagline}
            </p>

            {/* Admin-only system health shortcut */}
            {isAdmin && (
              <div className="pt-2">
                <Link
                  to="/health"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-950"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  <Activity className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Check system status</span>
                </Link>
              </div>
            )}
          </div>

          {/* Offerings */}
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-carbon-950 dark:text-white">
              Offerings
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/services" className="hover:text-carbon-950 dark:hover:text-white transition-colors">
                  Our services
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-carbon-950 dark:hover:text-white transition-colors">
                  Proprietary Products
                </Link>
              </li>
              <li>
                <Link to="/case-studies" className="hover:text-carbon-950 dark:hover:text-white transition-colors">
                  Case Studies
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Culture */}
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-carbon-950 dark:text-white">
              Company
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="hover:text-carbon-950 dark:hover:text-white transition-colors">
                  {content.aboutLinkLabel}
                </Link>
              </li>
              <li>
                <Link to="/careers" className="inline-flex items-center gap-1.5 hover:text-carbon-950 dark:hover:text-white transition-colors">
                  <span>Careers</span>
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-950/60 px-1.5 py-0.5 rounded border border-brand-200 dark:border-brand-800">Hiring</span>
                </Link>
              </li>
              <li>
                <Link to="/applications" className="hover:text-carbon-950 dark:hover:text-white transition-colors">
                  Candidate Status Portal
                </Link>
              </li>
              <li>
                <Link to="/testimonials" className="hover:text-carbon-950 dark:hover:text-white transition-colors">
                  Client Endorsements
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-carbon-950 dark:hover:text-white transition-colors">
                  Engineering Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Engage & Inquire */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-carbon-950 dark:text-white">
              Engage
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/consultations" className="hover:text-carbon-950 dark:hover:text-white transition-colors">
                  Book Technical Consultation
                </Link>
              </li>
              <li>
                <Link to="/leads" className="hover:text-carbon-950 dark:hover:text-white transition-colors">
                  Scope &amp; Budget Estimator
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-carbon-950 dark:hover:text-white transition-colors">
                  Contact Leadership
                </Link>
              </li>
              <li>
                <Link to="/newsletter" className="hover:text-carbon-950 dark:hover:text-white transition-colors">
                  Newsletter
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Legal, Location & Dynamic Social Icons */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-concrete-200 pt-7 dark:border-carbon-800 md:flex-row">
          <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-left">
            <p className="text-xs text-graphite-500 dark:text-zinc-400">
              &copy; {CURRENT_YEAR} {content.name}. All rights reserved.
            </p>
            <nav
              aria-label="Legal policies"
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-graphite-500 dark:text-zinc-400 md:justify-start"
            >
              <Link
                to="/privacy-policy"
                className="hover:text-carbon-950 dark:hover:text-white transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms-of-service"
                className="hover:text-carbon-950 dark:hover:text-white transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                to="/cookie-policy"
                className="hover:text-carbon-950 dark:hover:text-white transition-colors"
              >
                Cookie Policy
              </Link>
              <Link
                to="/security"
                className="hover:text-carbon-950 dark:hover:text-white transition-colors"
              >
                Security
              </Link>
              <button
                type="button"
                onClick={openConsentPreferences}
                className="hover:text-carbon-950 dark:hover:text-white transition-colors cursor-pointer"
              >
                Cookie Preferences
              </button>
            </nav>
          </div>

          <div className="flex flex-col items-center gap-2.5 md:items-end">
            {/* Dynamically configured social links from settings */}
            {socialLinks.length > 0 && (
              <div className="flex items-center gap-5">
                {socialLinks.map((link) => (
                  <a
                    key={link.key}
                    href={sanitizeHref(link.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-graphite-500 hover:text-carbon-950 dark:text-zinc-400 dark:hover:text-white transition-colors"
                    aria-label={link.label}
                    title={link.label}
                  >
                    <SocialIcon platform={link.platform} className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
            <span className="font-mono text-[10px] tracking-[0.05em] uppercase text-graphite-500 dark:text-zinc-500">
              Addis Ababa &amp; Mekelle, Ethiopia &middot; EAT (UTC+3)
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
