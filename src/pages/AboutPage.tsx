import { ArrowRight, ArrowUpRight, ChevronDown, Compass, Target } from 'lucide-react';
import { Link } from 'react-router';
import { useAboutPageContent } from '@/domains/settings/application/use-cases/usePageContent';
import { HeaderBanner } from '@/layouts/components';
import { DynamicIcon } from '@/shared/ui/icon/DynamicIcon';
import { RevealSection } from '@/shared/ui/motion';

export function AboutPage() {
  const { content, isLoading } = useAboutPageContent();
  const { banner, story, mission, vision, stats, valuesTitle, values, cta } = content;

  if (isLoading) return <HeaderBanner isLoading />;

  return (
    <div className="w-full bg-white text-carbon-950 dark:bg-carbon-950 dark:text-white">
      {/* Asymmetric Hero */}
      <header className="w-full border-b border-concrete-200 dark:border-carbon-800">
        <div className="max-w-7xl mx-auto w-full grid items-center gap-10 lg:grid-cols-2 lg:gap-14 px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-[72px]">
          <div>
            {banner.badge && (
              <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
                <span className="h-0.5 w-7 bg-brand-600" aria-hidden="true" />
                {banner.badge}
              </p>
            )}
            <h1 className="mt-4 font-display text-[clamp(2rem,7vw,3.5rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-balance">
              {banner.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-graphite-600 sm:text-[17px] dark:text-slate-300">
              {banner.description}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5 text-sm font-semibold">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-[10px] bg-brand-600 px-6 py-3.5 text-white transition-colors hover:bg-brand-700"
              >
                Explore services <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                to="/case-studies"
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-concrete-300 bg-white px-5 py-3.5 text-carbon-950 transition-colors hover:border-carbon-950 dark:border-carbon-800 dark:bg-carbon-900 dark:text-white dark:hover:border-zinc-600"
              >
                See our work <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-[20px] border border-carbon-800 bg-carbon-950 text-white shadow-xl">
              <div className="h-64 sm:h-72 overflow-hidden">
                <img
                  src="/visuals/studio-horizon.jpg"
                  width="640"
                  height="320"
                  alt="Veyroo architectural engineering studio"
                  className="w-full h-full object-cover block"
                />
              </div>
            {stats.length > 0 && (
              <dl className="grid grid-cols-2 gap-y-5 px-6 py-6 sm:px-8 sm:py-7 border-t border-white/10">
                {stats.map((fact) => (
                  <div
                    key={fact.label}
                    className="grid gap-1 px-2 even:border-l even:border-white/15 even:pl-6 only:col-span-2 only:flex only:items-center only:justify-between only:gap-3"
                  >
                    <dt className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.07em] text-brand-300">
                      <DynamicIcon name={fact.icon} aria-hidden="true" className="size-3.5 text-brand-300" />
                      {fact.label}
                    </dt>
                    <dd className="font-display text-lg font-bold tracking-[-0.02em] sm:text-2xl text-white">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            </div>
        </div>
      </header>

      {/* Story, Mission & Vision */}
      <RevealSection>
      <section className="w-full bg-concrete-100 border-b border-concrete-200 dark:bg-carbon-900 dark:border-carbon-800">
        <div className="max-w-7xl mx-auto w-full grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14 px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <div>
            {story.badge && (
              <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
                {story.badge}
              </p>
            )}
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.1] tracking-[-0.025em]">
              {story.title}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-graphite-600 dark:text-slate-300">
              {story.description}
            </p>
          </div>
          <div className="flex flex-col justify-center divide-y divide-concrete-300 dark:divide-carbon-800">
            {[
              { ...mission, Icon: Target, dark: false },
              { ...vision, Icon: Compass, dark: true },
            ].map(({ title, text, Icon, dark }) => (
              <div key={title} className="flex gap-4 py-6 first:pt-0 last:pb-0">
                <span
                  className={
                    dark
                      ? 'grid size-11 shrink-0 place-items-center rounded-xl bg-carbon-950 text-amber-400 dark:bg-zinc-800'
                      : 'grid size-11 shrink-0 place-items-center rounded-xl border border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-800 dark:bg-brand-950/70 dark:text-brand-300'
                  }
                >
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold">{title}</h2>
                  <p className="mt-1 text-[15px] leading-6 text-graphite-600 dark:text-slate-300">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      </RevealSection>

      {/* FAQ Accordion + Dark Carbon CTA */}
      <div className="max-w-7xl mx-auto w-full grid items-start gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-14 px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {values.length > 0 && (
          <section>
            <p className="mb-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
              Working Together
            </p>
            <h2 className="mb-5 font-display text-3xl sm:text-[34px] font-extrabold tracking-[-0.025em]">
              {valuesTitle}
            </h2>
            <div className="border-t border-carbon-950 dark:border-zinc-700">
              {values.map(({ title, description, icon }, index) => (
                <details
                  key={title}
                  open={index === 0}
                  className="group border-b border-concrete-200 dark:border-carbon-800"
                >
                  <summary className="flex cursor-pointer list-none items-center gap-3 py-5 font-display text-lg font-bold hover:text-brand-700 dark:hover:text-brand-300 [&::-webkit-details-marker]:hidden">
                    <DynamicIcon name={icon} aria-hidden="true" className="size-4.5 shrink-0 text-brand-600 dark:text-brand-400" />
                    <span>{title}</span>
                    <ChevronDown aria-hidden="true" className="ml-auto size-5 shrink-0 text-graphite-500 transition-transform group-open:rotate-180 group-open:text-brand-600" />
                  </summary>
                  <p className="max-w-prose pb-5 pl-7 text-sm leading-6 text-graphite-600 dark:text-slate-300">
                    {description}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        <section className="flex flex-col items-start gap-5 rounded-[20px] bg-carbon-950 p-8 sm:p-10 text-white dark:border dark:border-carbon-800">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-800 bg-brand-950/90 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-brand-300">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
            Start Small
          </span>
          <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-[-0.025em] text-balance">
            {cta.title}
          </h2>
          <p className="text-[15px] leading-6 text-zinc-400">{cta.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm font-semibold">
            <Link
              to={cta.buttonHref || '/contact'}
              className="inline-flex items-center gap-2 rounded-[10px] bg-brand-600 px-6 py-3.5 text-white transition-colors hover:bg-brand-700"
            >
              {cta.buttonLabel} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              to="/consultations?book=true"
              className="inline-flex items-center rounded-[10px] border border-carbon-800 px-5 py-3.5 text-white transition-colors hover:border-zinc-500"
            >
              Request a call
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AboutPage;
export { AboutPage as Component };
