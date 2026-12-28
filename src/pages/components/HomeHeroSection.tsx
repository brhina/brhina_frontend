import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useHomePageContent } from '@/domains/settings/application/use-cases/usePageContent';
import { useHeroLatestUpdates } from '../hooks/useHeroLatestUpdates';
import { DynamicIcon } from '@/shared/ui/icon/DynamicIcon';
import { cn } from '@/shared/utils/cn';

const VELOCITY_BARS = [32, 42, 28, 50, 46, 58, 52, 64, 68, 76];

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

  // Fallback accent on the final phrase to preserve the Paper display rhythm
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
  const latestDispatch = total > 0 ? updates[0] : null;

  useEffect(() => {
    if (total <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 6000);
    return () => clearInterval(timer);
  }, [total, isPaused]);

  const getActionLabel = (type: string, fallbackLabel?: string) => {
    const labels = heroContent.actionLabels || {};
    return labels[type] || labels.default || fallbackLabel || 'Explore update';
  };

  return (
    <section
      aria-label="Latest engineering dispatches and system updates"
      className="w-full bg-white dark:bg-carbon-950 border-b border-concrete-200 dark:border-carbon-800"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row lg:items-center lg:justify-between gap-12 lg:gap-16 px-4 sm:px-6 lg:px-16 py-12 sm:py-16 lg:py-[72px]">
        {/* Left: Editorial Value Proposition */}
        <div className="flex flex-col gap-7 flex-1 max-w-2xl">
          <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-concrete-200 bg-concrete-100 px-3 py-1.5 dark:border-carbon-800 dark:bg-carbon-900">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-carbon-950 dark:text-slate-100">
              {heroContent.badge || 'Veyroo Tech'}
            </span>
            <span className="text-concrete-300 dark:text-carbon-800 hidden sm:inline">&bull;</span>
            <span className="font-mono text-[11px] font-medium tracking-[0.02em] text-graphite-600 dark:text-slate-400 hidden sm:inline">
              {heroContent.kicker}
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-extrabold leading-[1.04] tracking-[-0.035em] text-carbon-950 dark:text-white text-balance">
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
              className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-concrete-300 bg-white px-5.5 py-3.5 text-[15px] font-semibold text-carbon-950 transition-colors hover:border-carbon-950 hover:bg-concrete-100/60 dark:border-carbon-800 dark:bg-carbon-900 dark:text-white dark:hover:border-slate-600"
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

        {/* Right: Dark Carbon Control Tower + Live Dispatch */}
        <div
          className="flex flex-col gap-3 w-full lg:w-[560px] xl:w-[576px] shrink-0"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="overflow-hidden rounded-[20px] border border-carbon-800 bg-carbon-950 text-white">
            {/* Window Chrome */}
            <div className="flex items-center justify-between border-b border-carbon-800 px-5 py-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-carbon-800" />
                  <span className="h-2 w-2 rounded-full bg-carbon-800" />
                  <span className="h-2 w-2 rounded-full bg-carbon-800" />
                </div>
                <span className="font-mono text-[11px] font-medium text-zinc-400 truncate">
                  {activeUpdate ? 'updates.veyroo.tech' : 'estatepilot.veyroo.tech'}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800 bg-emerald-950/90 px-2.5 py-1 shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <span className="font-mono text-[10px] font-semibold tracking-[0.06em] text-emerald-300">
                  {activeUpdate ? 'DISPATCH' : 'LIVE'}
                </span>
              </div>
            </div>

            {activeUpdate ? (
              <div className="flex flex-col gap-4 p-5 sm:p-6">
                {/* Active Live Update Visual */}
                <Link
                  to={activeUpdate.href}
                  className="group relative block h-48 sm:h-52 w-full overflow-hidden rounded-xl border border-carbon-800 bg-carbon-900"
                >
                  {activeUpdate.image ? (
                    <img
                      src={activeUpdate.image}
                      alt={activeUpdate.title}
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <img
                      src="/projects/estatepilot/estatedashboard.png"
                      alt="Veyroo Tech product interface"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/85 via-carbon-950/20 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-carbon-950/80 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-white backdrop-blur-sm">
                      {activeUpdate.typeLabel}
                    </span>
                    {activeUpdate.dateFormatted && (
                      <span className="font-mono text-[10px] font-medium text-zinc-200">
                        {activeUpdate.dateFormatted}
                      </span>
                    )}
                  </div>
                </Link>

                {/* Update Title & Action */}
                <div className="flex flex-col gap-2">
                  <Link
                    to={activeUpdate.href}
                    className="font-display text-xl sm:text-[22px] font-bold leading-snug tracking-[-0.02em] text-white transition-colors hover:text-brand-300 line-clamp-2"
                  >
                    {activeUpdate.title}
                  </Link>
                  <div className="flex items-center justify-between pt-2">
                    <Link
                      to={activeUpdate.href}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-brand-400 hover:text-brand-300 transition-colors"
                    >
                      <span>{getActionLabel(activeUpdate.type, activeUpdate.typeLabel)}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
                                ? 'w-6 bg-brand-500'
                                : 'w-1.5 bg-zinc-700 hover:bg-zinc-500',
                            )}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Compact KPI Footer Strip inside Control Tower */}
                <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-carbon-800">
                  <div className="rounded-lg border border-carbon-800 bg-carbon-900 px-3 py-2.5">
                    <div className="font-mono text-[9px] font-semibold tracking-[0.06em] text-zinc-400">
                      RESPONSE SLA
                    </div>
                    <div className="font-display text-lg font-extrabold text-white">82%</div>
                  </div>
                  <div className="rounded-lg border border-carbon-800 bg-carbon-900 px-3 py-2.5">
                    <div className="font-mono text-[9px] font-semibold tracking-[0.06em] text-zinc-400">
                      CONFLICTS
                    </div>
                    <div className="font-display text-lg font-extrabold text-brand-500">0</div>
                  </div>
                  <div className="rounded-lg border border-carbon-800 bg-carbon-900 px-3 py-2.5">
                    <div className="font-mono text-[9px] font-semibold tracking-[0.06em] text-zinc-400">
                      FHA CHECK
                    </div>
                    <div className="font-display text-lg font-extrabold text-emerald-400">100%</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4.5 p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-white">
                      Operations Control Tower
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      EstatePilot AI &middot; Multi-tenant real estate operations
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-brand-600 px-3 py-1.5 text-[11px] font-semibold text-white">
                    Review queue (9)
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-carbon-800 bg-carbon-900 p-3.5">
                    <div className="font-mono text-[10px] font-semibold tracking-[0.06em] text-zinc-400">
                      RESPONSE SLA
                    </div>
                    <div className="font-display text-2xl sm:text-[28px] font-extrabold leading-tight text-white mt-1">
                      82%
                    </div>
                    <div className="text-[11px] font-medium text-emerald-400 mt-0.5">
                      Median 38s reply
                    </div>
                  </div>
                  <div className="rounded-xl border border-carbon-800 bg-carbon-900 p-3.5">
                    <div className="font-mono text-[10px] font-semibold tracking-[0.06em] text-zinc-400">
                      DOUBLE-BOOK
                    </div>
                    <div className="font-display text-2xl sm:text-[28px] font-extrabold leading-tight text-brand-500 mt-1">
                      0
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">PG exclusion lock</div>
                  </div>
                  <div className="rounded-xl border border-carbon-800 bg-carbon-900 p-3.5">
                    <div className="font-mono text-[10px] font-semibold tracking-[0.06em] text-zinc-400">
                      FHA GUARDRAIL
                    </div>
                    <div className="font-display text-2xl sm:text-[28px] font-extrabold leading-tight text-white mt-1">
                      100%
                    </div>
                    <div className="text-[11px] font-medium text-emerald-400 mt-0.5">
                      Pre-dispatch check
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-carbon-800 bg-carbon-900 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.06em] text-zinc-400">
                      5-PILLAR MATCH VELOCITY &middot; LAST 10 DAYS
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-emerald-400">
                      +34.2%
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-2 h-20 pt-2 border-b border-carbon-800">
                    {VELOCITY_BARS.map((height, idx) => (
                      <div
                        key={idx}
                        style={{ height: `${height}%` }}
                        className={cn(
                          'flex-1 rounded-t-[4px] transition-all',
                          idx === 9
                            ? 'bg-brand-600'
                            : idx === 8
                              ? 'bg-brand-600/80'
                              : idx === 7
                                ? 'bg-brand-600/60'
                                : idx >= 5
                                  ? 'bg-zinc-600'
                                  : idx >= 3
                                    ? 'bg-zinc-700'
                                    : 'bg-carbon-800',
                        )}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-950 bg-[#1c1410] px-3.5 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-950 text-amber-400">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-brand-200 truncate">
                        Human-in-the-loop gate active
                      </div>
                      <div className="text-[11px] text-zinc-400 truncate">
                        9 AI-drafted replies passed compliance review
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-brand-500 shrink-0">
                    APPROVE &rarr;
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Slim Live Dispatch Bar Underneath */}
          <Link
            to={latestDispatch?.href || '/products/cadence'}
            className="group flex items-center justify-between gap-3 rounded-[14px] border border-concrete-200 bg-concrete-100 px-4 py-3.5 transition-colors hover:border-brand-300 dark:border-carbon-800 dark:bg-carbon-900 dark:hover:border-brand-700"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="shrink-0 rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-brand-700 dark:border-brand-800 dark:bg-brand-950/70 dark:text-brand-300">
                {latestDispatch?.isUpdated ? 'Updated' : 'New'}
              </span>
              <span className="text-[13px] font-semibold text-carbon-950 dark:text-white truncate">
                {latestDispatch?.title || 'Cadence: Multi-tenant OKRs & Telebirr ETB billing'}
              </span>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-carbon-950 transition-transform group-hover:translate-x-0.5 dark:text-white"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HomeHeroSection;
