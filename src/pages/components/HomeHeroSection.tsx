import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useHomePageContent } from '@/domains/settings/application/use-cases/usePageContent';
import { useHeroLatestUpdates } from '../hooks/useHeroLatestUpdates';
import { DynamicIcon } from '@/shared/ui/icon/DynamicIcon';
import { cn } from '@/shared/utils/cn';

function renderAccentTitle(title: string, highlight: string) {
  if (!title) return null;
  if (highlight && title.includes(highlight)) {
    const idx = title.indexOf(highlight);
    return (
      <>
        {title.slice(0, idx)}
        <span className="text-brand-600 dark:text-brand-400">{highlight}</span>
        {title.slice(idx + highlight.length)}
      </>
    );
  }

  const marker = 'team and customers';
  const markerIdx = title.toLowerCase().indexOf(marker);
  if (markerIdx !== -1) {
    return (
      <>
        {title.slice(0, markerIdx)}
        <span className="text-brand-600 dark:text-brand-400">
          {title.slice(markerIdx, markerIdx + marker.length)}
        </span>
        {title.slice(markerIdx + marker.length)}
      </>
    );
  }

  return title;
}

export function HomeHeroSection() {
  const { content } = useHomePageContent();
  const { hero: heroContent, proofPoints } = content;
  const { updates, isLoading } = useHeroLatestUpdates();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = updates.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const activeUpdate = total > 0 ? updates[safeIndex] : null;

  useEffect(() => {
    if (total <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 6000);
    return () => clearInterval(timer);
  }, [total, isPaused]);

  return (
    <section
      aria-label="Latest engineering dispatches and system updates"
      className="w-full bg-white dark:bg-carbon-950 border-b border-concrete-200 dark:border-carbon-800"
    >
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 lg:items-center gap-10 lg:gap-12 px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* Left: Editorial Value Proposition */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-concrete-200 bg-concrete-100 px-3 py-1.5 dark:border-carbon-800 dark:bg-carbon-900">
            {/* <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" /> */}
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-carbon-950 dark:text-slate-100">
              {heroContent.badge || 'Veyroo Tech'}
            </span>
            {heroContent.kicker && (
              <>
                <span className="text-concrete-300 dark:text-carbon-800 hidden sm:inline">&bull;</span>
                <span className="font-mono text-[11px] font-medium tracking-[0.02em] text-graphite-600 dark:text-slate-400 hidden sm:inline">
                  {heroContent.kicker}
                </span>
              </>
            )}
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.05] tracking-[-0.035em] text-carbon-950 dark:text-white text-balance">
            {renderAccentTitle(heroContent.title, heroContent.titleHighlight)}
          </h1>

          <p className="text-base sm:text-lg leading-7 text-graphite-600 dark:text-slate-300 max-w-xl">
            {isLoading ? heroContent.loadingText : heroContent.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
            <Link
              to={heroContent.primaryCtaHref || '/contact'}
              className="inline-flex items-center justify-center gap-2.5 rounded-[10px] bg-brand-600 px-6 py-3.5 text-[15px] font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98] shadow-xs"
            >
              <span>{heroContent.primaryCtaLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to={heroContent.secondaryCtaHref || '/services'}
              className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-concrete-300 bg-white px-5.5 py-3.5 text-[15px] font-semibold text-carbon-950 transition-colors hover:border-carbon-950 hover:bg-concrete-100/60 dark:border-carbon-800 dark:bg-carbon-900 dark:text-white dark:hover:border-slate-600 dark:hover:bg-carbon-800"
            >
              <span>{heroContent.secondaryCtaLabel}</span>
            </Link>
          </div>

          {proofPoints && proofPoints.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-5 border-t border-concrete-200 dark:border-carbon-800">
              {proofPoints.map((item, idx) => (
                <div key={idx} className="inline-flex items-center gap-2">
                  <DynamicIcon
                    name={item.icon || 'CheckCircle2'}
                    className="h-4 w-4 text-brand-600 dark:text-brand-400 shrink-0"
                  />
                  <span className="text-[13px] font-medium text-graphite-600 dark:text-slate-300">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Borderless Update Image + Title Only */}
        <div
          className="lg:col-span-5 flex flex-col gap-3 w-full"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {activeUpdate ? (
            <div className="flex flex-col gap-3.5">
              <Link
                to={activeUpdate.href}
                className="group block focus:outline-none"
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-concrete-100 dark:bg-carbon-900">
                  <img
                    src={activeUpdate.image || '/visuals/platform-architecture.jpg'}
                    alt={activeUpdate.title}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <h2 className="mt-3.5 font-display text-xl sm:text-2xl font-bold leading-snug tracking-[-0.02em] text-carbon-950 transition-colors group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400 line-clamp-2">
                  {activeUpdate.title}
                </h2>
              </Link>

              {total > 1 && (
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured updates">
                  {updates.map((u, idx) => (
                    <button
                      key={u.id}
                      type="button"
                      role="tab"
                      aria-selected={safeIndex === idx}
                      aria-label={`Show update ${idx + 1}: ${u.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        'h-1.5 rounded-full transition-all cursor-pointer',
                        safeIndex === idx
                          ? 'w-6 bg-brand-600 dark:bg-brand-500'
                          : 'w-1.5 bg-concrete-300 hover:bg-graphite-500 dark:bg-zinc-700 dark:hover:bg-zinc-500',
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <Link to="/products" className="group block focus:outline-none">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-concrete-100 dark:bg-carbon-900">
                <img
                  src="/visuals/platform-architecture.jpg"
                  alt="Software built by Veyroo Tech"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <h2 className="mt-3.5 font-display text-xl sm:text-2xl font-bold leading-snug tracking-[-0.02em] text-carbon-950 transition-colors group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                Software built for your business
              </h2>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export default HomeHeroSection;
