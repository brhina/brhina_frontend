import { RevealSection } from '@/shared/ui/motion';

const METRICS = [
  {
    value: 'Web & Mobile',
    label: 'CUSTOM SOFTWARE',
    description: 'Websites, apps, and portals built around your work',
    accent: false,
  },
  {
    value: 'Clear Plan',
    label: 'BEFORE WE START',
    description: 'Know the scope, timeline, and cost up front',
    accent: false,
  },
  {
    value: 'Real Previews',
    label: 'TRY AS WE BUILD',
    description: 'Test working versions with your team early',
    accent: true,
  },
  {
    value: 'Team Training',
    label: 'LAUNCH & SUPPORT',
    description: 'Hands-on onboarding and ongoing care',
    accent: false,
  },
] as const;

export function HomeProofMetrics() {
  return (
    <section
      aria-label="How we help at a glance"
      className="w-full bg-concrete-100 dark:bg-carbon-900 border-b border-concrete-200 dark:border-carbon-800"
    >
      <RevealSection className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-concrete-200 dark:divide-carbon-800">
        {METRICS.map((metric) => (
          <div
            key={metric.label}
            className="flex flex-col gap-1.5 py-6 sm:px-6 lg:first:pl-0 lg:last:pr-0 lg:py-7"
          >
            <span
              className={
                metric.accent
                  ? 'font-display text-2xl sm:text-[26px] font-extrabold tracking-[-0.03em] text-brand-600 dark:text-brand-400'
                  : 'font-display text-2xl sm:text-[26px] font-extrabold tracking-[-0.03em] text-carbon-950 dark:text-white'
              }
            >
              {metric.value}
            </span>
            <span className="font-mono text-[11px] font-semibold tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
              {metric.label}
            </span>
            <span className="text-[13px] text-graphite-600 dark:text-slate-300">
              {metric.description}
            </span>
          </div>
        ))}
      </RevealSection>
    </section>
  );
}

export default HomeProofMetrics;
