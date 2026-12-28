const METRICS = [
  {
    value: '06',
    label: 'PROPRIETARY PLATFORMS',
    description: 'SaaS, AI, PropTech, Hospitality & WebRTC',
    accent: false,
  },
  {
    value: '11',
    label: 'SERVICES & WORKSHOPS',
    description: 'Build, modernize & train engineering teams',
    accent: false,
  },
  {
    value: '100%',
    label: 'HUMAN-VERIFIED AI',
    description: 'Grounded answers & pre-dispatch guardrails',
    accent: true,
  },
  {
    value: 'ADD · MQX',
    label: 'BASED IN ETHIOPIA',
    description: 'Addis Ababa & Mekelle · Global delivery',
    accent: false,
  },
] as const;

export function HomeProofMetrics() {
  return (
    <section
      aria-label="Key capabilities at a glance"
      className="w-full bg-concrete-100 dark:bg-carbon-900 border-b border-concrete-200 dark:border-carbon-800"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-concrete-200 dark:divide-carbon-800">
        {METRICS.map((metric) => (
          <div
            key={metric.label}
            className="flex flex-col gap-1 px-4 sm:px-6 lg:px-10 py-6 lg:py-7"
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
      </div>
    </section>
  );
}

export default HomeProofMetrics;
