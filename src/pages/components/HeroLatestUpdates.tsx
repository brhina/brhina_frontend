import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  BookOpen,
  FolderGit2,
  GraduationCap,
  Video,
  Package,
  Layers,
  Cpu,
  Sparkles,
} from 'lucide-react';
import {
  useHeroLatestUpdates,
  type HeroUpdateItem,
} from '../hooks/useHeroLatestUpdates';
import { useHomePageContent } from '@/domains/settings/application/use-cases/usePageContent';
import type {
  HeroContent,
  ProofPointItem,
} from '@/domains/settings/domain/settings-content.types';
import { Button } from '@/shared/ui/button';
import { DynamicIcon } from '@/shared/ui/icon/DynamicIcon';
import { cn } from '@/shared/utils/cn';

const ICON_COMPONENTS: Record<string, React.ComponentType<{ className?: string }>> = {
  BookOpen,
  FolderGit2,
  GraduationCap,
  Video,
  Package,
  Layers,
  Cpu,
  Sparkles,
};

function renderUpdateIcon(iconName: string, className = 'w-4 h-4') {
  const Comp = ICON_COMPONENTS[iconName] || Sparkles;
  return <Comp className={className} />;
}

/** Renders the settings-driven title with its brand-accented substring. */
function renderTitle(title: string, highlight: string) {
  if (!title) return null;
  if (!highlight) return title;
  const index = title.indexOf(highlight);
  if (index === -1) return title;
  return (
    <>
      {title.slice(0, index)}
      <span className="text-brand-600 dark:text-brand-400">{highlight}</span>
      {title.slice(index + highlight.length)}
    </>
  );
}

export interface HeroLatestUpdatesProps {
  /** Overrides the proof points sourced from settings (tests / stories). */
  proofPoints?: ProofPointItem[];
  /** Overrides the hero copy sourced from settings (tests / stories). */
  hero?: HeroContent;
}

export function HeroLatestUpdates({ proofPoints, hero }: HeroLatestUpdatesProps) {
  const { content } = useHomePageContent();
  const heroContent = hero ?? content.hero;
  const proofPointsList = proofPoints ?? content.proofPoints;
  const { updates, isLoading } = useHeroLatestUpdates();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const total = updates.length;

  // Smoothly scroll horizontally to a specific slide index
  const scrollToSlide = useCallback((index: number) => {
    if (!scrollContainerRef.current) return;
    const width = scrollContainerRef.current.clientWidth;
    scrollContainerRef.current.scrollTo({
      left: index * width,
      behavior: 'smooth',
    });
    setActiveIndex(index);
  }, []);

  // Auto-changing / scrolling timer: smoothly advances horizontally every 5 seconds unless paused
  useEffect(() => {
    if (total <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setActiveIndex((current) => {
        const next = (current + 1) % total;
        if (scrollContainerRef.current) {
          const width = scrollContainerRef.current.clientWidth;
          scrollContainerRef.current.scrollTo({
            left: next * width,
            behavior: 'smooth',
          });
        }
        return next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [total, isPaused]);

  // Sync activeIndex when the user manually scrolls or swipes horizontally
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const scrollLeft = scrollContainerRef.current.scrollLeft;
    const width = scrollContainerRef.current.clientWidth;
    if (width > 0) {
      const newIndex = Math.round(scrollLeft / width);
      if (newIndex >= 0 && newIndex < total && newIndex !== activeIndex) {
        setActiveIndex(newIndex);
      }
    }
  };

  if (total === 0) {
    return (
      <div
        role="region"
        aria-label="Latest engineering dispatches and system updates"
        className="w-full relative min-h-[480px] sm:min-h-[560px] lg:min-h-[620px] flex flex-col justify-between py-6 sm:py-10 lg:py-14 px-4 sm:px-8 lg:px-12 bg-white dark:bg-slate-950 text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 sm:px-4 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 self-center max-w-full">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500" />
          </span>
          <span className="truncate">{heroContent.badge}</span>
          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">&bull;</span>
          <span className="font-mono uppercase tracking-wider text-[11px] text-brand-600 dark:text-brand-400 hidden sm:inline">
            {heroContent.kicker}
          </span>
        </div>

        <div className="text-center max-w-3xl mx-auto space-y-4 my-auto px-2">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-950 dark:text-white leading-[1.15]">
            {renderTitle(heroContent.title, heroContent.titleHighlight)}
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal max-w-2xl mx-auto">
            {isLoading ? heroContent.loadingText : heroContent.subtitle}
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-4 pt-2 w-full max-w-xs sm:max-w-none mx-auto">
            <Link to={heroContent.primaryCtaHref} className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto justify-center font-bold">
                <span>{heroContent.primaryCtaLabel}</span>
              </Button>
            </Link>
            <Link to={heroContent.secondaryCtaHref} className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto justify-center border-slate-200 dark:border-slate-800">
                <span>{heroContent.secondaryCtaLabel}</span>
              </Button>
            </Link>
          </div>
        </div>

        {proofPointsList && proofPointsList.length > 0 && (
          <div className="w-full max-w-4xl mx-auto border-t border-slate-200 dark:border-slate-800 pt-4 sm:pt-6">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 lg:gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
              {proofPointsList.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-900/80 shadow-2xs text-[11px] sm:text-xs text-slate-700 dark:text-slate-300"
                >
                  <DynamicIcon name={item.icon || 'CheckCircle2'} className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-brand-500 shrink-0" />
                  <span className="font-semibold tracking-tight">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const getActionLabel = (item: HeroUpdateItem) => {
    const labels = heroContent.actionLabels || {};
    return labels[item.type] || labels.default || item.typeLabel || item.type;
  };

  return (
    <div
      role="region"
      aria-label="Latest engineering dispatches and system updates"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full relative min-h-[480px] sm:min-h-[560px] lg:min-h-[620px] flex flex-col justify-between pt-4 sm:pt-6 pb-4 sm:pb-6 bg-white dark:bg-slate-950 text-slate-900 dark:text-white select-none border-b border-slate-200 dark:border-slate-800 overflow-hidden"
    >
      {/* Top Header Row: Live indicator & branding overline */}
      <div className="relative z-10 flex items-center justify-center sm:justify-start px-4 sm:px-8 lg:px-12 pb-4 border-b border-slate-200 dark:border-slate-800 w-full">
        {/* Brand & live dispatch badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 sm:px-4 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-full">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500" />
          </span>
          <span className="truncate">{heroContent.badge}</span>
          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">&bull;</span>
          <span className="font-mono uppercase tracking-wider text-[11px] text-brand-600 dark:text-brand-400 hidden sm:inline">
            {heroContent.kicker}
          </span>
        </div>
      </div>

      {/* Full-Width Horizontal Scrolling & Auto-Changing Track */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="w-full flex-1 flex overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-none relative z-10"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {updates.map((item) => {
          const hasImage = Boolean(item.image);
          return (
            <div
              key={item.id}
              className="w-full min-w-full min-h-[290px] sm:min-h-[340px] lg:min-h-[380px] shrink-0 snap-center snap-always relative flex flex-col justify-center items-center text-center px-4 sm:px-8 lg:px-12 py-8 sm:py-10 lg:py-12 space-y-4 sm:space-y-6 overflow-hidden"
            >
              {/* Full-clarity cover image with balanced flat scrim for crisp foreground legibility */}
              {hasImage && (
                <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                  <img
                    src={item.image}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-cover object-center opacity-100 transition-opacity duration-300"
                  />
                  <div className="absolute inset-0 bg-slate-950/40 dark:bg-slate-950/45" />
                </div>
              )}

              {/* Category Pill Badge + Tag + Date with thin border */}
              <div className="relative z-10 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-sm',
                    hasImage
                      ? 'border-white/25 bg-slate-950/75 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200',
                  )}
                >
                  {renderUpdateIcon(
                    item.iconName,
                    cn('w-3.5 h-3.5', hasImage ? 'text-brand-400' : 'text-brand-500'),
                  )}
                  <span>{item.typeLabel}</span>
                </span>

                {item.isUpdated && (
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border backdrop-blur-sm',
                      hasImage
                        ? 'border-brand-400/50 bg-brand-600/90 text-white'
                        : 'border-brand-500/40 bg-brand-50/90 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300',
                    )}
                  >
                    Updated
                  </span>
                )}

                {item.tag && (
                  <span
                    className={cn(
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border backdrop-blur-sm',
                      hasImage
                        ? 'border-white/20 bg-slate-950/65 text-slate-100'
                        : 'border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 text-slate-600 dark:text-slate-400',
                    )}
                  >
                    {item.tag}
                  </span>
                )}

                {item.dateFormatted && (
                  <span
                    className={cn(
                      'font-mono text-xs',
                      hasImage
                        ? 'text-white/90 drop-shadow-xs'
                        : 'text-slate-400 dark:text-slate-500',
                    )}
                  >
                    &bull; {item.dateFormatted}
                  </span>
                )}
              </div>

              {/* Grand Post Title (Just the post only, no extra descriptions) */}
              <h1
                className={cn(
                  'relative z-10 text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.2] sm:leading-[1.15] max-w-4xl mx-auto px-2',
                  hasImage
                    ? 'text-white drop-shadow-[0_2px_12px_rgba(2,6,23,0.75)]'
                    : 'text-slate-950 dark:text-white',
                )}
              >
                <Link
                  to={item.href}
                  className={cn(
                    'transition-colors',
                    hasImage
                      ? 'hover:text-brand-300'
                      : 'hover:text-brand-600 dark:hover:text-brand-400',
                  )}
                >
                  {item.title}
                </Link>
              </h1>

              {/* Action CTAs with mobile responsive layout */}
              <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-4 pt-1 sm:pt-2 w-full max-w-xs sm:max-w-none mx-auto">
                <Link to={item.href} className="w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight className="w-4 h-4 shrink-0" />}
                    className="w-full sm:w-auto justify-center font-bold border border-brand-600 shadow-sm"
                  >
                    <span>{getActionLabel(item)}</span>
                  </Button>
                </Link>

                <Link to={heroContent.primaryCtaHref} className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="lg"
                    className={cn(
                      'w-full sm:w-auto justify-center backdrop-blur-sm',
                      hasImage
                        ? 'border-white/30 bg-white/95 text-slate-900 hover:bg-white shadow-sm dark:border-white/25 dark:bg-slate-900/90 dark:text-white dark:hover:bg-slate-900'
                        : 'border-slate-300 bg-white/90 dark:border-slate-700 dark:bg-slate-900/90',
                    )}
                  >
                    <span>{heroContent.primaryCtaLabel}</span>
                  </Button>
                </Link>

                <Link to={heroContent.secondaryCtaHref} className="w-full sm:w-auto">
                  <Button
                    variant="ghost"
                    size="lg"
                    className={cn(
                      'w-full sm:w-auto justify-center backdrop-blur-sm',
                      hasImage
                        ? 'border border-white/25 bg-slate-950/70 text-white hover:bg-slate-950/85 hover:text-white'
                        : 'border border-slate-200/90 bg-white/75 dark:border-slate-800 dark:bg-slate-900/75',
                    )}
                  >
                    <span>{heroContent.secondaryCtaLabel}</span>
                  </Button>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Area: Slide Indicator Dots & Technical Proof Points (with thin border-t) */}
      <div className="relative z-10 w-full border-t border-slate-200 dark:border-slate-800 pt-4 sm:pt-6 px-4 sm:px-8 lg:px-12 space-y-4 sm:space-y-6">
        {/* Slide Indicator Dots (1 to 5) */}
        <div
          role="tablist"
          aria-label="Post slides"
          className="flex items-center justify-center gap-2 py-1"
        >
          {updates.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`Go to slide ${idx + 1}: ${item.title}`}
              aria-selected={activeIndex === idx}
              title={`Switch to: ${item.title}`}
              className={cn(
                'h-2.5 rounded-full transition-all duration-300 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-brand-500 border',
                activeIndex === idx
                  ? 'w-10 bg-brand-500 border-brand-500'
                  : 'w-2.5 bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:bg-slate-300 dark:hover:bg-slate-700',
              )}
            />
          ))}
        </div>

        {/* Technical Proof Points with thin borders */}
        {proofPointsList && proofPointsList.length > 0 && (
          <div className="w-full max-w-4xl mx-auto">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 lg:gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
              {proofPointsList.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-900/80 shadow-2xs text-[11px] sm:text-xs text-slate-700 dark:text-slate-300"
                >
                  <DynamicIcon name={item.icon || 'CheckCircle2'} className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-brand-500 shrink-0" />
                  <span className="font-semibold tracking-tight">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default HeroLatestUpdates;
