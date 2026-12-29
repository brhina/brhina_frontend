import { useState } from 'react';
import { useParams, Link } from 'react-router';
import {
  Building2,
  Users,
  Clock,
  AlertTriangle,
  Lightbulb,
  Cpu,
  Trophy,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { isFallbackId } from '@/core/cache/fallback.utils';
import { NotFoundError } from '@/core/errors/AppError';
import { useAuthStore } from '@/core/auth/auth.store';
import { useCaseStudy } from '../../application/use-cases/useCaseStudy';
import { useUpdateCaseStudy } from '../../application/use-cases/useUpdateCaseStudy';
import type { UpdateCaseStudyDto } from '../../infrastructure/case-studies.dto';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Drawer } from '@/shared/ui/drawer';
import { Skeleton } from '@/shared/ui/skeleton';
import { CaseStudyMetrics } from '../components/CaseStudyMetrics';
import { CaseStudyDownload } from '../components/CaseStudyDownload';
import { CaseStudyForm } from '../components/CaseStudyForm';
import { RevealSection } from '@/shared/ui/motion';
import { parseStructuredNarrative } from '@/shared/utils/string';

export function CaseStudyPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuthStore();

  const canWrite =
    user?.isAdmin ||
    (Array.isArray(user?.permissions) && user.permissions.includes('case-studies:write'));

  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);

  const { data: study, isLoading, isError, error } = useCaseStudy(slug);
  const updateMutation = useUpdateCaseStudy();

  const handleUpdate = async (dto: UpdateCaseStudyDto) => {
    if (!study) return;
    await updateMutation.mutateAsync({ id: study.id, dto });
    setIsEditDrawerOpen(false);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto w-full px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-14 w-3/4" />
        <Skeleton className="aspect-video w-full rounded-2xl" />
        <div className="grid grid-cols-3 gap-6">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      </div>
    );
  }

  if ((error instanceof NotFoundError) || !study || (isError && isLoading)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Case Study Not Found
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          The requested enterprise case study could not be located or has been unpublished.
        </p>
        <div className="pt-4">
          <Link to="/case-studies">
            <Button variant="outline">
              <span>Back to Case Studies</span>
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isFallback = isFallbackId(study.id);
  const parsedSolution = parseStructuredNarrative(study.solution || '');

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Staff Inline Control Header */}
      {canWrite && !isFallback && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800/50 dark:bg-brand-950/20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-800 dark:text-brand-300">
              Staff Controls:
            </span>
            <Badge
              variant="brand"
              size="sm"
              className="capitalize font-mono text-xs"
            >
              Status: {study.status}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setIsEditDrawerOpen(true)}
            >
              <span>Edit Case Study</span>
            </Button>
          </div>
        </div>
      )}

      {/* Editorial 2-Column Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12 border-b border-concrete-200 dark:border-carbon-800 pb-10">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand" size="sm" className="font-semibold capitalize">
              {study.clientIndustry}
            </Badge>
            {study.status !== 'published' && (
              <Badge variant="neutral" size="sm" className="capitalize text-xs">
                {study.status}
              </Badge>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-carbon-950 dark:text-white leading-[1.1] text-balance">
            {study.title}
          </h1>

          <p className="text-base sm:text-lg text-graphite-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
            {study.summary}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-graphite-600 dark:text-zinc-400 pt-1">
            <span className="flex items-center gap-1.5 font-semibold text-carbon-950 dark:text-white">
              <Building2 className="h-4 w-4 text-brand-600" />
              <span>{study.client}</span>
            </span>

            {study.duration && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                <span>{study.duration}</span>
              </span>
            )}

            {study.teamSize && (
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                <span>{study.teamSize} Engineers</span>
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-concrete-100 dark:bg-carbon-900">
            <img
              src={study.coverImage || '/visuals/platform-architecture.jpg'}
              alt={study.title}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Outcome Metrics Cards */}
      {study.metrics && study.metrics.length > 0 && (
        <RevealSection className="space-y-3">
          <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-graphite-500 dark:text-zinc-400">
            Key Results
          </h2>
          <CaseStudyMetrics metrics={study.metrics} variant="cards" />
        </RevealSection>
      )}

      {/* Main Grid: Narrative + Project Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* The Challenge */}
          <RevealSection>
            <section className="rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-concrete-100/70 dark:bg-carbon-900/80 p-6 sm:p-8 space-y-3">
              <div className="flex items-center gap-2.5 text-carbon-900 dark:text-zinc-200">
                <AlertTriangle className="h-5 w-5 text-brand-600" />
                <h2 className="font-display text-xl font-bold tracking-tight text-carbon-950 dark:text-white">
                  The Challenge
                </h2>
              </div>
              <p className="text-sm sm:text-[15px] text-graphite-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                {study.challenge}
              </p>
            </section>
          </RevealSection>

          {/* Strategic Approach */}
          {study.approach && (
            <RevealSection delay={0.05}>
              <section className="rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-white dark:bg-carbon-900 p-6 sm:p-8 space-y-3">
                <div className="flex items-center gap-2.5 text-brand-600 dark:text-brand-400">
                  <Lightbulb className="h-5 w-5" />
                  <h2 className="font-display text-xl font-bold tracking-tight text-carbon-950 dark:text-white">
                    Approach
                  </h2>
                </div>
                <p className="text-sm sm:text-[15px] text-graphite-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                  {study.approach}
                </p>
              </section>
            </RevealSection>
          )}

          {/* The Solution */}
          <RevealSection delay={0.08}>
            <section className="rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-white dark:bg-carbon-900 p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-brand-600 dark:text-brand-400">
                <Cpu className="h-5 w-5" />
                <h2 className="font-display text-xl font-bold tracking-tight text-carbon-950 dark:text-white">
                  What We Built
                </h2>
              </div>
              <div className="space-y-3 text-sm sm:text-[15px] text-graphite-600 dark:text-zinc-300 leading-relaxed">
                {parsedSolution.overview.length > 0 ? (
                  parsedSolution.overview.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))
                ) : (
                  <p className="whitespace-pre-line">{study.solution}</p>
                )}
              </div>
              {parsedSolution.sections.map((section) => (
                <div key={section.title} className="pt-2 space-y-3">
                  <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                    {section.title}
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {section.items.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl border border-concrete-200/80 bg-concrete-100 p-3 text-xs text-carbon-900 dark:border-carbon-800 dark:bg-carbon-950/60 dark:text-zinc-200"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          </RevealSection>

          {/* Results */}
          <RevealSection delay={0.1}>
            <section className="rounded-2xl border border-carbon-800 bg-carbon-950 text-white p-6 sm:p-8 space-y-3">
              <div className="flex items-center gap-2.5 text-emerald-400">
                <Trophy className="h-5 w-5" />
                <h2 className="font-display text-xl font-bold tracking-tight text-white">
                  Results
                </h2>
              </div>
              <p className="text-sm sm:text-[15px] text-zinc-200 leading-relaxed whitespace-pre-line">
                {study.results}
              </p>
            </section>
          </RevealSection>
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-concrete-100/70 dark:bg-carbon-900 p-6 space-y-4">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-graphite-500 dark:text-zinc-400">
              Project Summary
            </h3>
            <dl className="divide-y divide-concrete-200 dark:divide-carbon-800 text-xs space-y-2.5">
              <div className="flex justify-between pt-2 first:pt-0">
                <dt className="text-graphite-500 dark:text-zinc-400">Client</dt>
                <dd className="font-semibold text-carbon-950 dark:text-white">{study.client}</dd>
              </div>
              <div className="flex justify-between pt-2.5">
                <dt className="text-graphite-500 dark:text-zinc-400">Industry</dt>
                <dd className="font-semibold capitalize text-carbon-950 dark:text-white">{study.clientIndustry}</dd>
              </div>
              {study.clientSize && (
                <div className="flex justify-between pt-2.5">
                  <dt className="text-graphite-500 dark:text-zinc-400">Scale</dt>
                  <dd className="font-semibold text-carbon-950 dark:text-white">{study.clientSize}</dd>
                </div>
              )}
              {study.duration && (
                <div className="flex justify-between pt-2.5">
                  <dt className="text-graphite-500 dark:text-zinc-400">Timeline</dt>
                  <dd className="font-semibold text-carbon-950 dark:text-white">{study.duration}</dd>
                </div>
              )}
            </dl>

            <div className="pt-2">
              <Link
                to="/consultations?book=true"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              >
                <span>Discuss a similar project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {(study.downloadable || study.pdfUrl) && (
            <CaseStudyDownload
              pdfUrl={study.pdfUrl}
              title={study.title}
              variant="banner"
            />
          )}
        </div>
      </div>

      {/* Inline Drawer for Editing Case Study */}
      <Drawer
        isOpen={isEditDrawerOpen}
        onClose={() => setIsEditDrawerOpen(false)}
        title={`Edit: ${study.title}`}
        size="xl"
      >
        <CaseStudyForm
          initialData={study}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditDrawerOpen(false)}
          isLoading={updateMutation.isPending}
        />
      </Drawer>
    </div>
  );
}

export default CaseStudyPage;
export { CaseStudyPage as Component };
