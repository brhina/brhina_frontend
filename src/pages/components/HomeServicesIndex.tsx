import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useServices } from '@/domains/services/application/use-cases/useServices';
import { cn } from '@/shared/utils/cn';

export function HomeServicesIndex() {
  const { data } = useServices({ isFeatured: true, limit: 6 });
  const services = data?.services?.slice(0, 6) ?? [];

  if (services.length === 0) return null;

  return (
    <section
      aria-labelledby="home-services-heading"
      className="w-full bg-white dark:bg-carbon-950"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-4 sm:px-6 lg:px-16 py-16 sm:py-20 lg:py-24">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 lg:gap-12">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
              01 / Capabilities &amp; Services
            </span>
            <h2
              id="home-services-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.08] tracking-[-0.03em] text-carbon-950 dark:text-white text-balance"
            >
              Practical software for the bottlenecks slowing you down.
            </h2>
          </div>

          <div className="flex flex-col lg:items-end gap-3 max-w-sm">
            <p className="text-[15px] leading-6 text-graphite-600 dark:text-slate-300 lg:text-right">
              Every service starts with a real workflow your team runs today — clear scope and effort before we write code.
            </p>
            <Link
              to="/services"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-carbon-950 hover:text-brand-700 dark:text-white dark:hover:text-brand-400 transition-colors"
            >
              <span>View all services &amp; workshops</span>
              <ArrowRight
                className="h-4 w-4 text-brand-600 transition-transform group-hover:translate-x-0.5 dark:text-brand-400"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Hairline-Ruled Editorial Index */}
        <div className="w-full border-t border-carbon-950 dark:border-zinc-700">
          {services.map((service, idx) => {
            const indexLabel = String(idx + 1).padStart(2, '0');
            const isHighlighted = idx === 1;
            return (
              <Link
                key={service.id}
                to={`/services/${service.slug}`}
                className={cn(
                  'group flex flex-col md:flex-row md:items-center gap-3 md:gap-8 w-full px-3 py-6 md:py-7 border-b border-concrete-200 dark:border-carbon-800 transition-colors',
                  isHighlighted
                    ? 'bg-concrete-100/80 hover:bg-concrete-100 dark:bg-carbon-900/70 dark:hover:bg-carbon-900'
                    : 'hover:bg-concrete-100/70 dark:hover:bg-carbon-900/60',
                )}
              >
                <div className="flex items-center gap-4 md:gap-8 md:w-[390px] lg:w-[416px] shrink-0">
                  <span
                    className={cn(
                      'w-10 shrink-0 font-mono text-xs font-semibold transition-colors',
                      isHighlighted
                        ? 'text-brand-600 dark:text-brand-400'
                        : 'text-graphite-500 group-hover:text-brand-600 dark:text-zinc-500 dark:group-hover:text-brand-400',
                    )}
                  >
                    {indexLabel}
                  </span>
                  <h3 className="font-display text-xl sm:text-[22px] font-bold tracking-[-0.02em] text-carbon-950 dark:text-white group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors">
                    {service.name}
                  </h3>
                </div>

                <p className="flex-1 text-sm leading-6 text-graphite-600 dark:text-slate-300 md:pl-0 pl-14">
                  {service.shortDescription || service.tagline}
                </p>

                <div className="flex items-center justify-between md:justify-end gap-6 pl-14 md:pl-0 shrink-0">
                  <div className="flex flex-col md:items-end md:w-[140px] shrink-0">
                    {service.estimatedTimeline && (
                      <span className="font-mono text-xs font-semibold text-carbon-950 dark:text-white">
                        {service.estimatedTimeline}
                      </span>
                    )}
                    <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-graphite-500 dark:text-zinc-400">
                      {service.category.replace('-', ' ')}
                    </span>
                  </div>
                  <span className="flex w-8 shrink-0 justify-end">
                    <ArrowUpRight
                      className={cn(
                        'h-4.5 w-4.5 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
                        isHighlighted
                          ? 'text-brand-600 dark:text-brand-400'
                          : 'text-graphite-500 group-hover:text-brand-600 dark:text-zinc-500 dark:group-hover:text-brand-400',
                      )}
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HomeServicesIndex;
