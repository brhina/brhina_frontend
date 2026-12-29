import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ShieldCheck, Scale, Calendar, Globe2, Mail } from 'lucide-react';
import { useLegalSettings } from '@/domains/settings/application/use-cases/usePublicSettings';
import { Badge } from '@/shared/ui/badge';

export interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

export interface LegalDocumentShellProps {
  badge: string;
  title: string;
  subtitle: string;
  contactEmail?: string;
  contactLabel?: string;
  sections: LegalSection[];
  headerExtra?: ReactNode;
}

export function LegalDocumentShell({
  badge,
  title,
  subtitle,
  contactEmail,
  contactLabel = 'Privacy & Legal Inquiries',
  sections,
  headerExtra,
}: LegalDocumentShellProps) {
  const legal = useLegalSettings();
  const resolvedEmail = contactEmail || legal.privacyEmail;

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <header className="space-y-5 border-b border-concrete-200 pb-8 dark:border-carbon-800">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="brand" size="md" dot className="font-mono text-[10px] font-bold uppercase tracking-wider">
            {badge}
          </Badge>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-graphite-500 dark:text-zinc-400">
            <Calendar className="h-3.5 w-3.5 text-brand-500" />
            Effective Date: {legal.effectiveDate}
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.03em] text-carbon-950 dark:text-white">
          {title}
        </h1>

        <p className="text-base sm:text-lg text-graphite-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
          {subtitle}
        </p>

        {/* Governance Metadata Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
          <div className="rounded-xl border border-concrete-200 bg-white p-4 dark:border-carbon-800 dark:bg-carbon-900">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-500" />
              <span>Data Controller</span>
            </div>
            <p className="mt-1.5 text-sm font-semibold text-carbon-950 dark:text-white">
              {legal.entityName}
            </p>
          </div>

          <div className="rounded-xl border border-concrete-200 bg-white p-4 dark:border-carbon-800 dark:bg-carbon-900">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
              <Globe2 className="h-3.5 w-3.5 text-brand-500" />
              <span>Regulatory Framework</span>
            </div>
            <p className="mt-1.5 text-xs font-medium text-graphite-600 dark:text-zinc-300">
              {legal.jurisdiction}
            </p>
          </div>

          <div className="rounded-xl border border-concrete-200 bg-white p-4 dark:border-carbon-800 dark:bg-carbon-900">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
              <Mail className="h-3.5 w-3.5 text-brand-500" />
              <span>{contactLabel}</span>
            </div>
            <a
              href={`mailto:${resolvedEmail}`}
              className="mt-1.5 inline-block text-sm font-semibold text-brand-700 hover:underline dark:text-brand-400 break-all"
            >
              {resolvedEmail}
            </a>
          </div>
        </div>

        {headerExtra}
      </header>

      {/* Main Content: Sticky Table of Contents + Policy Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-8">
        <nav
          aria-label="Policy sections"
          className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-concrete-200 bg-concrete-100/70 p-5 dark:border-carbon-800 dark:bg-carbon-900/60"
        >
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-carbon-950 dark:text-zinc-200 mb-3">
            <Scale className="h-3.5 w-3.5 text-brand-500" />
            <span>Contents</span>
          </div>
          <ol className="space-y-2 text-xs">
            {sections.map((sec, idx) => (
              <li key={sec.id}>
                <a
                  href={`#${sec.id}`}
                  className="text-graphite-600 hover:text-brand-700 dark:text-zinc-400 dark:hover:text-brand-400 transition-colors"
                >
                  {idx + 1}. {sec.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="lg:col-span-8 space-y-6">
          {sections.map((sec, idx) => (
            <section
              key={sec.id}
              id={sec.id}
              className="scroll-mt-24 rounded-2xl border border-concrete-200 bg-white p-6 sm:p-8 dark:border-carbon-800 dark:bg-carbon-900 space-y-4"
            >
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-carbon-950 dark:text-white">
                {idx + 1}. {sec.title}
              </h2>
              <div className="text-sm text-graphite-600 dark:text-zinc-300 leading-relaxed space-y-3">
                {sec.content}
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Cross-links to related policies */}
      <footer className="rounded-2xl border border-concrete-200 bg-concrete-100/70 p-6 dark:border-carbon-800 dark:bg-carbon-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-display text-sm font-bold text-carbon-950 dark:text-white">
            Related Governance &amp; Trust Policies
          </p>
          <p className="text-xs text-graphite-500 dark:text-zinc-400">
            Review our complete privacy, contractual, cookie, and security disclosures.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <Link to="/privacy-policy" className="text-brand-700 hover:underline dark:text-brand-400">
            Privacy Policy
          </Link>
          <span className="text-concrete-300 dark:text-zinc-700">&bull;</span>
          <Link to="/terms-of-service" className="text-brand-700 hover:underline dark:text-brand-400">
            Terms of Service
          </Link>
          <span className="text-concrete-300 dark:text-zinc-700">&bull;</span>
          <Link to="/cookie-policy" className="text-brand-700 hover:underline dark:text-brand-400">
            Cookie Policy
          </Link>
          <span className="text-concrete-300 dark:text-zinc-700">&bull;</span>
          <Link to="/security" className="text-brand-700 hover:underline dark:text-brand-400">
            Security &amp; Trust
          </Link>
        </div>
      </footer>
    </div>
  );
}
