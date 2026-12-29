import { useState, useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight, Building2, Pencil, Trash2 } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useCaseStudies } from '../../application/use-cases/useCaseStudies';
import { useCreateCaseStudy } from '../../application/use-cases/useCreateCaseStudy';
import { useUpdateCaseStudy } from '../../application/use-cases/useUpdateCaseStudy';
import { useDeleteCaseStudy } from '../../application/use-cases/useDeleteCaseStudy';
import type { CaseStudyEntity } from '../../domain/entities/case-study.entity';
import type { CreateCaseStudyDto, UpdateCaseStudyDto } from '../../infrastructure/case-studies.dto';
import { CaseStudyForm } from '../components/CaseStudyForm';
import { Drawer } from '@/shared/ui/drawer';
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';
import { cn } from '@/shared/utils/cn';
import { RevealSection } from '@/shared/ui/motion';

export function CaseStudiesPage() {
  const { user } = useAuthStore();

  const isStaff =
    user?.isAdmin ||
    (Array.isArray(user?.permissions) && user.permissions.includes('case-studies:read'));
  const canWrite =
    user?.isAdmin ||
    (Array.isArray(user?.permissions) && user.permissions.includes('case-studies:write'));

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingStudy, setEditingStudy] = useState<CaseStudyEntity | null>(null);
  const [studyToDelete, setStudyToDelete] = useState<CaseStudyEntity | null>(null);

  const { data, isLoading } = useCaseStudies({ isAdminView: isStaff });

  const createMutation = useCreateCaseStudy();
  const updateMutation = useUpdateCaseStudy();
  const deleteMutation = useDeleteCaseStudy();

  const studies = useMemo(() => data?.items || [], [data?.items]);

  const handleOpenCreate = () => {
    setEditingStudy(null);
    setIsDrawerOpen(true);
  };

  const handleEdit = (study: CaseStudyEntity) => {
    setEditingStudy(study);
    setIsDrawerOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!studyToDelete) return;
    await deleteMutation.mutateAsync(studyToDelete.id);
    setStudyToDelete(null);
  };

  const handleFormSubmit = async (dto: CreateCaseStudyDto | UpdateCaseStudyDto) => {
    if (editingStudy) {
      await updateMutation.mutateAsync({ id: editingStudy.id, dto });
    } else {
      await createMutation.mutateAsync(dto as CreateCaseStudyDto);
    }
    setIsDrawerOpen(false);
    setEditingStudy(null);
  };

  return (
    <div className="w-full bg-white dark:bg-carbon-950">
      {/* Editorial Hero */}
      <section className="w-full border-b border-concrete-200 dark:border-carbon-800">
        <div className="max-w-7xl mx-auto w-full flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-10 px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-10">
          <div className="space-y-3 max-w-2xl">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
              Case Studies
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.06] tracking-[-0.035em] text-carbon-950 dark:text-white text-balance">
              Real projects, measured results.
            </h1>
          </div>
          <div className="flex flex-col lg:items-end gap-3.5 max-w-sm">
            <p className="text-[15px] leading-6 text-graphite-600 dark:text-slate-300 lg:text-right">
              See the problems we solved, what we built, and the results.
            </p>
            {canWrite && (
              <Button variant="primary" size="sm" onClick={handleOpenCreate}>
                Create Case Study
              </Button>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
        {isLoading && (
          <div className="space-y-10">
            {[1, 2, 3].map((i) => (
              <div key={i} className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-8 border-b border-concrete-200 dark:border-carbon-800">
                <Skeleton className="lg:col-span-5 h-72 rounded-2xl" />
                <div className="lg:col-span-7 space-y-4">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-10 w-3/4" />
                  <Skeleton className="h-24 w-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && studies.length === 0 && (
          <div className="rounded-2xl border border-dashed border-concrete-300 p-12 text-center dark:border-carbon-800">
            <Building2 className="mx-auto h-10 w-10 text-graphite-500 mb-3" />
            <h3 className="font-display text-lg font-bold text-carbon-950 dark:text-white">
              No enterprise case studies found
            </h3>
            {canWrite && (
              <Button type="button" variant="primary" size="sm" onClick={handleOpenCreate} className="mt-4">
                Create Case Study
              </Button>
            )}
          </div>
        )}

        {!isLoading && studies.length > 0 && (
          <div className="divide-y divide-concrete-200 dark:divide-carbon-800">
            {studies.map((study, idx) => {
              const reverseOnDesktop = idx % 2 === 1;
              return (
                <RevealSection key={study.id} delay={idx * 0.04}>
                  <article
                    className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8 lg:gap-12 py-12 first:pt-4"
                  >
                    <div
                      className={cn(
                        'lg:col-span-5',
                        reverseOnDesktop && 'lg:order-2',
                      )}
                    >
                      <Link
                        to={`/case-studies/${study.slug}`}
                        className="group block h-full overflow-hidden rounded-2xl bg-concrete-100 dark:bg-carbon-900"
                      >
                        <img
                          src={study.coverImage || '/visuals/platform-architecture.jpg'}
                          alt={study.title}
                          className="h-56 sm:h-64 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </Link>
                    </div>

                  <div
                    className={cn(
                      'flex flex-col justify-between gap-5 lg:col-span-7',
                      reverseOnDesktop && 'lg:order-1',
                    )}
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-[11px] font-bold text-brand-700 dark:text-brand-400">
                          {study.client}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-graphite-500 dark:text-zinc-400">
                          &middot; {study.clientIndustry}
                          {study.duration ? ` · ${study.duration}` : ''}
                        </span>
                      </div>

                      <h2 className="font-display text-2xl sm:text-[30px] font-extrabold leading-[1.15] tracking-[-0.025em] text-carbon-950 dark:text-white">
                        <Link
                          to={`/case-studies/${study.slug}`}
                          className="hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
                        >
                          {study.title}
                        </Link>
                      </h2>

                      <p className="text-sm leading-6 text-graphite-600 dark:text-slate-300 line-clamp-3">
                        {study.summary}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      {study.metrics && study.metrics.length > 0 && (
                        <div className="grid grid-cols-3 gap-3 flex-1">
                          {study.metrics.slice(0, 3).map((m, mIdx) => (
                            <div
                              key={`${m.label}-${mIdx}`}
                              className="rounded-[10px] border border-concrete-200 bg-concrete-100 px-3.5 py-3 dark:border-carbon-800 dark:bg-carbon-900"
                            >
                              <div
                                className={cn(
                                  'font-display text-lg sm:text-[22px] font-extrabold leading-tight',
                                  mIdx === 0
                                    ? 'text-brand-600 dark:text-brand-400'
                                    : 'text-carbon-950 dark:text-white',
                                )}
                              >
                                {m.value}
                              </div>
                              <div className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.04em] text-graphite-500 dark:text-zinc-400 mt-0.5 truncate">
                                {m.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          to={`/case-studies/${study.slug}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-concrete-300 px-3.5 py-2 font-mono text-[11px] font-semibold text-carbon-950 hover:border-carbon-950 dark:border-carbon-800 dark:text-white"
                        >
                          <span>Read study</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                        </Link>
                        {canWrite && (
                          <>
                            <button
                              type="button"
                              aria-label="Edit case study"
                              onClick={() => handleEdit(study)}
                              className="rounded-lg border border-concrete-200 p-2 text-graphite-600 hover:border-brand-400 hover:text-brand-700 dark:border-carbon-800 dark:text-zinc-300 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete case study"
                              onClick={() => setStudyToDelete(study)}
                              className="rounded-lg border border-concrete-200 p-2 text-red-600 hover:border-red-400 dark:border-carbon-800 dark:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
                </RevealSection>
              );
            })}
          </div>
        )}

        {/* Dark Carbon Bottom CTA Band */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 rounded-[20px] bg-carbon-950 px-8 py-9 sm:px-10 sm:py-10 text-white dark:border dark:border-carbon-800">
          <div className="space-y-1.5 max-w-xl">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-500">
              Start a project
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-white">
              Have a project in mind?
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/consultations?book=true"
              className="inline-flex items-center gap-2 rounded-[10px] bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              <span>Book consultation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/leads"
              className="inline-flex items-center rounded-[10px] border border-carbon-800 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:border-zinc-500"
            >
              Scope estimator
            </Link>
          </div>
        </div>
      </div>

      {/* Drawer: Add / Edit Case Study */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={editingStudy ? `Edit: ${editingStudy.title}` : 'Create Enterprise Case Study'}
        size="xl"
      >
        <CaseStudyForm
          initialData={editingStudy}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsDrawerOpen(false)}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      </Drawer>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(studyToDelete)}
        onClose={() => setStudyToDelete(null)}
        title="Delete Case Study"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Are you sure you want to permanently delete case study{' '}
            <strong className="text-slate-900 dark:text-white">"{studyToDelete?.title}"</strong>? This will remove all associated metrics and reports.
          </p>
          <div className="flex items-center justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setStudyToDelete(null)} disabled={deleteMutation.isPending}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete} isLoading={deleteMutation.isPending}>
              Delete Case Study
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default CaseStudiesPage;
export { CaseStudiesPage as Component };
