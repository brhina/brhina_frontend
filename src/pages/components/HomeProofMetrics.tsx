import { RevealSection } from '@/shared/ui/motion';

const METRICS = [
  {
    value: '06',
    label: 'PRODUCTS',
    description: 'Ready-to-use business software',
    accent: false,
  },
  {
    value: '11',
    label: 'SERVICES & WORKSHOPS',
    description: 'Custom software & team training',
    accent: false,
  },
  {
    value: '100%',
    label: 'HUMAN-CHECKED AI',
    description: 'Reviewed before anything sends',
    accent: true,
  },
  {
    value: 'Ethiopia',
    label: 'LOCAL & GLOBAL',
    description: 'Addis Ababa & Mekelle',
    accent: false,
  },
] as const;

export function HomeProofMetrics() {
  return (
    <section
      aria-label="Key capabilities at a glance"
      className="w-full bg-concrete-100 dark:bg-carbon-900 border-b border-concrete-200 dark:border-carbon-800"
    >
      <RevealSection className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-concrete-200 dark:divide-carbon-800">
        {METRICS.map((metric) => (
          <div
            key={metric.label}
            className="flex flex-col gap-1 py-6 sm:px-6 first:pl-0 last:pr-0 lg:py-7"
          >
            <span
              className={
                metric.accent
                  ? 'font-display text-3xl font-extrabold tracking-[-0.03em] text-brand-600 dark:text-brand-400'
                  : 'font-display text-3xl font-extrabold tracking-[-0.03em] text-carbon-950 dark:text-white'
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
