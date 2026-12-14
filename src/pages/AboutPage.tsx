import { ArrowRight, ArrowUpRight, ChevronDown, Compass, MessagesSquare, Target } from 'lucide-react';
import { Link } from 'react-router';
import sunrise from '@/assets/about-sunrise.svg';
import { useAboutPageContent } from '@/domains/settings/application/use-cases/usePageContent';
import { HeaderBanner } from '@/layouts/components';
import { DynamicIcon } from '@/shared/ui/icon/DynamicIcon';

export function AboutPage() {
  const { content, isLoading } = useAboutPageContent();
  const { banner, story, mission, vision, stats, valuesTitle, values, cta } = content;

  if (isLoading) return <HeaderBanner isLoading />;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 px-4 py-8 text-slate-900 sm:space-y-16 sm:px-6 lg:px-8 lg:py-12 dark:text-white">
      <header className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          {banner.badge && (
            <p className="flex items-center gap-3 text-sm font-semibold text-brand-700 dark:text-brand-300">
              <span className="h-0.5 w-8 bg-brand-500" />
              {banner.badge}
            </p>
          )}
          <h1 className="mt-4 text-[clamp(1.625rem,8.4vw,3rem)] font-black leading-[1.08] tracking-tight text-balance lg:text-[clamp(2.5rem,4vw,3.25rem)]">
            {banner.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            {banner.description}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-white hover:bg-brand-800 dark:bg-brand-400 dark:text-slate-950 dark:hover:bg-brand-300"
            >
              Explore services <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link to="/case-studies" className="inline-flex items-center gap-1 py-3 hover:underline">
              See our work <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl bg-[#101b31] text-white dark:ring-1 dark:ring-slate-700">
          <img src={sunrise} width="640" height="320" alt="" className="w-full" />
          {stats.length > 0 && (
            <dl className="grid grid-cols-2 gap-y-5 px-2 pt-3 pb-6 sm:px-6 sm:pb-7">
              {stats.map((fact) => (
                <div key={fact.label} className="grid gap-1 px-3 even:border-l even:border-slate-600 only:col-span-2 only:flex only:items-center only:justify-center only:gap-2 sm:px-6">
                  <dt className="flex items-center gap-2 text-xs font-medium text-slate-300 sm:text-sm">
                    <DynamicIcon name={fact.icon} aria-hidden="true" className="size-4 text-brand-300" />
                    {fact.label}
                  </dt>
                  <dd className="text-base font-bold tracking-tight sm:text-xl">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </header>

      <section className="grid gap-8 border-y border-slate-200 py-10 sm:py-14 lg:grid-cols-2 lg:gap-14 dark:border-slate-800">
        <div>
          {story.badge && (
            <p className="mb-3 text-sm font-semibold text-brand-700 dark:text-brand-300">{story.badge}</p>
          )}
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{story.title}</h2>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">{story.description}</p>
        </div>
        <div className="space-y-7">
          {[{ ...mission, Icon: Target }, { ...vision, Icon: Compass }].map(({ title, text, Icon }) => (
            <div key={title} className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold">{title}</h2>
                <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        {values.length > 0 && (
          <section>
            <h2 className="mb-4 text-2xl font-bold tracking-tight sm:text-3xl">{valuesTitle}</h2>
            {values.map(({ title, description, icon }, index) => (
              <details
                key={title}
                open={index === 0}
                className="group border-b border-slate-200 dark:border-slate-800"
              >
                <summary className="flex cursor-pointer list-none items-center gap-3 py-5 font-semibold hover:text-brand-700 dark:hover:text-brand-300 [&::-webkit-details-marker]:hidden">
                  <DynamicIcon name={icon} aria-hidden="true" className="size-5 shrink-0 text-brand-600 dark:text-brand-400" />
                  {title}
                  <ChevronDown aria-hidden="true" className="ml-auto size-5 shrink-0 group-open:rotate-180" />
                </summary>
                <p className="max-w-prose pb-5 pl-8 leading-relaxed text-slate-600 dark:text-slate-300">
                  {description}
                </p>
              </details>
            ))}
          </section>
        )}
        <section className="rounded-3xl bg-brand-50 p-6 ring-1 ring-brand-200 sm:p-9 dark:bg-slate-900 dark:ring-slate-700">
          <MessagesSquare aria-hidden="true" className="size-8 text-brand-700 dark:text-brand-300" />
          <h2 className="mt-5 text-2xl font-bold tracking-tight text-balance sm:text-3xl">{cta.title}</h2>
          <p className="mt-3 leading-relaxed text-slate-700 dark:text-slate-300">{cta.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold">
            <Link
              to={cta.buttonHref || '/contact'}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
            >
              {cta.buttonLabel} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link to="/consultations?book=true" className="py-3 underline underline-offset-4">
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
