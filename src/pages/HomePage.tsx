import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { NewsletterSignupForm } from '@/domains/newsletter/presentation/components/NewsletterSignupForm';
import { useTestimonials } from '@/domains/testimonials/application/use-cases/useTestimonials';
import { useFeaturedTestimonials } from '@/domains/testimonials/application/use-cases/useFeaturedTestimonials';
import {
  useHomePageContent,
  useNewsletterContent,
  useProcessPageContent,
} from '@/domains/settings/application/use-cases/usePageContent';
import { TestimonialCarousel } from '@/domains/testimonials/presentation/components/TestimonialCarousel';
import { cn } from '@/shared/utils/cn';
import { RevealSection } from '@/shared/ui/motion';
import { HomeHeroSection } from './components/HomeHeroSection';
import { HomeProofMetrics } from './components/HomeProofMetrics';
import { HomeServicesIndex } from './components/HomeServicesIndex';
import { HomeSelectedWork } from './components/HomeSelectedWork';

export function HomePage() {
  const { data: featuredTestimonials, isLoading: isLoadingFeatured } = useFeaturedTestimonials();
  const { data: publicTestimonials, isLoading: isLoadingPublic } = useTestimonials();
  const { content, isLoading: isLoadingSettings } = useHomePageContent();
  const { content: processContent, isLoading: isLoadingProcess } = useProcessPageContent();
  const { content: newsletterContent, isLoading: isLoadingNewsletter } = useNewsletterContent();

  const { testimonials: testimonialsContent, cta, processSteps } = content;

  const testimonials =
    featuredTestimonials && featuredTestimonials.length > 0
      ? featuredTestimonials
      : publicTestimonials && publicTestimonials.length > 0
        ? publicTestimonials
        : [];

  return (
    <div className="flex flex-col w-full bg-white dark:bg-carbon-950">
      {/* 1. Hero + Borderless Update Showcase */}
      <HomeHeroSection />

      {/* 2. Key Metrics Strip */}
      <HomeProofMetrics />

      {/* 3. Services Index */}
      <HomeServicesIndex />

      {/* 4. Products & Work Showcase */}
      <HomeSelectedWork />

      {/* 5. Delivery Process */}
      {!isLoadingSettings && !isLoadingProcess && (processContent.badge || processContent.title) && (
        <section
          aria-labelledby="home-process-heading"
          className="w-full bg-concrete-100 dark:bg-carbon-900 border-b border-concrete-200 dark:border-carbon-800"
        >
          <div className="max-w-7xl mx-auto w-full flex flex-col gap-10 px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <div className="flex flex-col gap-2.5 max-w-2xl">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
                03 / {processContent.badge}
              </span>
              <h2
                id="home-process-heading"
                className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-carbon-950 dark:text-white text-balance"
              >
                {processContent.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-concrete-300 dark:border-carbon-800 pt-7">
              {processSteps.map((s, idx) => (
                <div key={s.step} className="flex flex-col gap-3">
                  <span
                    className={cn(
                      'grid h-7 w-7 shrink-0 place-items-center rounded-lg font-mono text-[11px] font-bold text-white',
                      idx === 0
                        ? 'bg-brand-600'
                        : 'bg-carbon-950 dark:bg-zinc-700',
                    )}
                  >
                    {s.step}
                  </span>
                  <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-carbon-950 dark:text-white">
                    {s.title}
                  </h3>
                  <p className="text-sm leading-6 text-graphite-600 dark:text-slate-300">
                    {s.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Client Stories & Studio Card */}
      {!isLoadingSettings && (testimonialsContent.badge || testimonialsContent.title) && (
        <section
          aria-labelledby="home-testimonials-heading"
          className="w-full bg-white dark:bg-carbon-950 border-b border-concrete-200 dark:border-carbon-800"
        >
          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 items-stretch gap-10 lg:gap-12 px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            {/* Left: Client Stories Carousel */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-8">
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
                    04 / {testimonialsContent.badge || 'Client stories'}
                  </span>
                  <Link
                    to="/testimonials"
                    className="group inline-flex items-center gap-1.5 text-sm font-semibold text-carbon-950 hover:text-brand-700 dark:text-white dark:hover:text-brand-400 transition-colors"
                  >
                    <span>{testimonialsContent.ctaLabel}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-brand-600 transition-transform group-hover:translate-x-0.5 dark:text-brand-400"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
                <h2
                  id="home-testimonials-heading"
                  className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-carbon-950 dark:text-white"
                >
                  {testimonialsContent.title}
                </h2>
              </div>

              <div className="w-full">
                {testimonials.length > 0 ? (
                  <TestimonialCarousel
                    testimonials={testimonials}
                    autoPlayInterval={5000}
                    className="rounded-[20px] border-concrete-200 bg-concrete-100/60 shadow-none dark:border-carbon-800 dark:bg-carbon-900"
                  />
                ) : isLoadingFeatured || isLoadingPublic ? (
                  <div className="w-full h-48 rounded-[20px] border border-concrete-200 bg-concrete-100 dark:border-carbon-800 dark:bg-carbon-900 animate-pulse flex items-center justify-center">
                    <span className="text-xs text-graphite-500">{testimonialsContent.loadingText}</span>
                  </div>
                ) : (
                  <div className="text-center py-12 px-4 rounded-[20px] border border-concrete-200 bg-concrete-100/60 dark:border-carbon-800 dark:bg-carbon-900">
                    <p className="text-sm text-graphite-600 dark:text-slate-400">
                      {testimonialsContent.emptyText}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Studio Card */}
            <RevealSection className="lg:col-span-4 lg:self-end">
              <aside className="flex flex-col overflow-hidden rounded-[20px] border border-carbon-800 bg-carbon-950 text-white">
                <div className="h-44 overflow-hidden">
                  <img
                    src="/visuals/studio-horizon.jpg"
                    width={640}
                    height={320}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full block object-cover"
                  />
                </div>
                <div className="flex flex-col gap-2 p-6">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-300">
                    Ethiopia &middot; Worldwide
                  </span>
                  <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-white">
                    Addis Ababa &amp; Mekelle
                  </h3>
                  <p className="text-[13px] leading-5 text-slate-300">
                    Software built around how your business actually works.
                  </p>
                  <Link
                    to="/about"
                    className="group mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-white hover:text-brand-300 transition-colors"
                  >
                    <span>About us</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-brand-400 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </aside>
            </RevealSection>
          </div>
        </section>
      )}

      {/* 7. Consultation CTA + Newsletter Split */}
      <section className="w-full bg-white dark:bg-carbon-950">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 items-stretch gap-5 px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          {!isLoadingSettings && cta.title && (
            <div className="flex flex-col justify-between gap-7 rounded-[20px] bg-carbon-950 p-8 sm:p-10 text-white lg:col-span-7 dark:border dark:border-carbon-800">
              <div className="flex flex-col gap-3 max-w-lg">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-500">
                  Start a conversation
                </span>
                <h2 className="font-display text-3xl sm:text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white text-balance">
                  {cta.title}
                </h2>
                {cta.description && (
                  <p className="text-[15px] leading-6 text-zinc-400">
                    {cta.description}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <Link
                  to={cta.primaryHref || '/consultations'}
                  className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                >
                  <span>{cta.primaryLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  to={cta.secondaryHref || '/case-studies'}
                  className="inline-flex items-center justify-center rounded-[10px] border border-carbon-800 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:border-zinc-500"
                >
                  <span>{cta.secondaryLabel}</span>
                </Link>
              </div>
            </div>
          )}

          <div
            className={cn(
              'flex flex-col justify-between gap-6 rounded-[20px] border border-concrete-200 bg-concrete-100 p-8 sm:p-10 dark:border-carbon-800 dark:bg-carbon-900',
              !isLoadingSettings && cta.title ? 'lg:col-span-5' : 'lg:col-span-12',
            )}
          >
            <div className="flex flex-col gap-2.5">
              {newsletterContent.badge && (
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
                  {newsletterContent.badge}
                </span>
              )}
              <h2 className="font-display text-2xl sm:text-[26px] font-extrabold leading-[1.14] tracking-[-0.025em] text-carbon-950 dark:text-white">
                {isLoadingNewsletter ? (
                  <span className="block h-8 w-56 animate-pulse rounded-lg bg-concrete-200 dark:bg-carbon-800" />
                ) : (
                  newsletterContent.title
                )}
              </h2>
              <p className="text-sm leading-6 text-graphite-600 dark:text-slate-300">
                {isLoadingNewsletter ? (
                  <span className="block h-5 w-full animate-pulse rounded-lg bg-concrete-200 dark:bg-carbon-800" />
                ) : (
                  newsletterContent.description
                )}
              </p>
            </div>

            <div className="@container">
              <NewsletterSignupForm source="home_page" compact />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
export { HomePage as Component };
