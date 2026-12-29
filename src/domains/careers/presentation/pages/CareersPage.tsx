import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight, Briefcase, Edit3, Loader2, Trash2 } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useJobPostings } from '../../application/use-cases/useJobPostings';
import { useDeleteJobPosting } from '../../application/use-cases/useDeleteJobPosting';
import { JobStatusBadge } from '../components/JobStatusBadge';
import { JobTypeBadge } from '../components/JobTypeBadge';
import { JobPostingForm } from '../components/JobPostingForm';
import { Drawer } from '@/shared/ui/drawer';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { cn } from '@/shared/utils/cn';
import type { JobPostingEntity } from '../../domain/entities/job-posting.entity';

const CULTURE_PILLARS = [
  {
    index: '01 / OWNERSHIP',
    title: 'Own your work',
    description:
      'Work closely with users, shape the solution, and ship from idea to launch.',
  },
  {
    index: '02 / FLEXIBILITY',
    title: 'Remote-first, EAT aligned',
    description:
      'Flexible hours with clear written decisions and hubs in Addis Ababa & Mekelle.',
  },
  {
    index: '03 / GROWTH',
    title: 'Learn by building',
    description:
      'Solve real business and software challenges alongside an experienced team.',
  },
];

export function CareersPage() {
  const { user, hasPermission } = useAuthStore();
  const canManage = Boolean(user?.isAdmin || hasPermission('careers:write'));

  const [viewFormat, setViewFormat] = useState<'grid' | 'table'>('grid');

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobPostingEntity | null>(null);

  const { data, isLoading, refetch } = useJobPostings({}, { admin: canManage });

  const deleteMutation = useDeleteJobPosting();

  const openCreateDrawer = () => {
    setEditingJob(null);
    setIsDrawerOpen(true);
  };

  const openEditDrawer = (job: JobPostingEntity) => {
    setEditingJob(job);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setEditingJob(null);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      await deleteMutation.mutateAsync(id);
      refetch();
    }
  };

  const jobs = data?.items || [];

  return (
    <div className="w-full bg-white dark:bg-carbon-950">
      {/* Editorial Hiring Hero */}
      <section className="w-full border-b border-concrete-200 dark:border-carbon-800">
        <div className="max-w-7xl mx-auto w-full flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-10 px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-10">
          <div className="space-y-3.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                We’re Hiring
              </span>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                {jobs.length} Open Position{jobs.length === 1 ? '' : 's'} &middot; Remote &amp; Ethiopia
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.06] tracking-[-0.035em] text-carbon-950 dark:text-white text-balance">
              Build software people rely on every day.
            </h1>
          </div>

          <div className="flex flex-col lg:items-end gap-3.5 max-w-sm">
            <p className="text-[15px] leading-6 text-graphite-600 dark:text-slate-300 lg:text-right">
              Small teams, clear ownership, and real impact across Ethiopia and beyond.
            </p>
            <Link
              to="/applications"
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-concrete-300 bg-white px-4 py-2.5 text-sm font-semibold text-carbon-950 transition-colors hover:border-carbon-950 dark:border-carbon-800 dark:bg-carbon-900 dark:text-white"
            >
              <span>Check application status</span>
              <ArrowUpRight className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
        {/* Culture Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CULTURE_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="flex flex-col gap-2.5 rounded-2xl border border-concrete-200 bg-concrete-100 p-7 dark:border-carbon-800 dark:bg-carbon-900"
            >
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-brand-700 dark:text-brand-400">
                {pillar.index}
              </span>
              <h2 className="font-display text-[22px] font-bold text-carbon-950 dark:text-white">
                {pillar.title}
              </h2>
              <p className="text-sm leading-6 text-graphite-600 dark:text-slate-300">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        {/* Open Positions Section */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-carbon-950 dark:text-white">
              Open Positions
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                Engineering &amp; Product
              </span>
              {canManage && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-concrete-100 dark:bg-carbon-900 p-0.5 rounded-xl border border-concrete-200 dark:border-carbon-800">
                    <button
                      type="button"
                      onClick={() => setViewFormat('grid')}
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors',
                        viewFormat === 'grid'
                          ? 'bg-white text-carbon-950 shadow-xs dark:bg-carbon-800 dark:text-white'
                          : 'text-graphite-600 dark:text-zinc-400',
                      )}
                      title="Grid View"
                    >
                      <span>Grid</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewFormat('table')}
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors',
                        viewFormat === 'table'
                          ? 'bg-white text-carbon-950 shadow-xs dark:bg-carbon-800 dark:text-white'
                          : 'text-graphite-600 dark:text-zinc-400',
                      )}
                      title="Recruiter Table View"
                    >
                      <span>Table</span>
                    </button>
                  </div>
                  <Button variant="primary" size="sm" onClick={openCreateDrawer} className="shrink-0">
                    Post New Role
                  </Button>
                </div>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
              <p className="text-sm text-graphite-600">Loading open positions…</p>
            </div>
          ) : jobs.length === 0 ? (
            <Card className="border-dashed border-concrete-300 dark:border-carbon-800 p-12 text-center">
              <CardContent className="space-y-4">
                <div className="mx-auto h-12 w-12 rounded-full bg-brand-50 dark:bg-brand-950/60 flex items-center justify-center text-brand-600 dark:text-brand-400">
                  <Briefcase className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-carbon-950 dark:text-white">
                    No open roles right now
                  </h3>
                  <p className="text-sm text-graphite-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
                    We are always glad to hear from strong engineers and builders. Send us a general introduction below.
                  </p>
                </div>
                {canManage && (
                  <Button variant="primary" size="sm" onClick={openCreateDrawer}>
                    Post New Role
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : viewFormat === 'table' && canManage ? (
            <div className="overflow-x-auto rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-white dark:bg-carbon-900">
              <table className="w-full text-left text-xs">
                <thead className="bg-concrete-100 dark:bg-carbon-950 border-b border-concrete-200 dark:border-carbon-800 text-graphite-600 dark:text-zinc-300 uppercase tracking-wider font-mono text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Role Title</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Mode &amp; Type</th>
                    <th className="px-4 py-3">Level</th>
                    <th className="px-4 py-3">Salary Range</th>
                    <th className="px-4 py-3">Applicants</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-concrete-200 dark:divide-carbon-800">
                  {jobs.map((job) => (
                    <tr key={job.id || job.slug} className="hover:bg-concrete-100/60 dark:hover:bg-carbon-950/60 transition-colors">
                      <td className="px-4 py-3.5 font-medium text-carbon-950 dark:text-white">
                        <div className="font-semibold">{job.title}</div>
                        <div className="text-graphite-500 text-[10px] font-mono">/{job.slug}</div>
                      </td>
                      <td className="px-4 py-3.5 text-graphite-600 dark:text-zinc-300">{job.department}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <JobTypeBadge mode={job.mode} />
                          <JobTypeBadge type={job.type} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5"><JobTypeBadge level={job.experienceLevel} /></td>
                      <td className="px-4 py-3.5 font-medium text-graphite-600 dark:text-zinc-300">{job.salaryRangeFormatted}</td>
                      <td className="px-4 py-3.5 font-mono text-carbon-950 dark:text-zinc-200">{job.applicationCount}</td>
                      <td className="px-4 py-3.5"><JobStatusBadge status={job.status} /></td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button variant="ghost" size="sm" onClick={() => openEditDrawer(job)} className="h-8 w-8 p-0" title="Edit Role">
                            <Edit3 className="h-3.5 w-3.5" />
                          </Button>
                          {job.id && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(job.id!)}
                              className="h-8 w-8 p-0 text-red-600 hover:bg-red-50 dark:text-red-400"
                              title="Delete Role"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="border-t border-carbon-950 dark:border-zinc-700">
              {jobs.map((job, idx) => (
                <div
                  key={job.id || job.slug}
                  className={cn(
                    'flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8 border-b border-concrete-200 px-4 py-6 transition-colors dark:border-carbon-800',
                    idx === 1
                      ? 'bg-concrete-100/80 hover:bg-concrete-100 dark:bg-carbon-900/70 dark:hover:bg-carbon-900'
                      : 'hover:bg-concrete-100/70 dark:hover:bg-carbon-900/50',
                  )}
                >
                  <div className="lg:w-[400px] shrink-0">
                    <h3 className="font-display text-xl sm:text-[22px] font-bold tracking-[-0.02em] text-carbon-950 dark:text-white">
                      {job.title}
                    </h3>
                    <p className="text-[13px] text-graphite-600 dark:text-slate-300 mt-1">
                      {job.department}
                      {job.salaryRangeFormatted ? ` · ${job.salaryRangeFormatted}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 flex-1">
                    <JobTypeBadge mode={job.mode} />
                    <JobTypeBadge type={job.type} />
                    <JobTypeBadge level={job.experienceLevel} />
                    {canManage && <JobStatusBadge status={job.status} />}
                  </div>

                  <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0">
                    {canManage && (
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEditDrawer(job)} className="h-8 w-8 p-0" title="Edit Role">
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        {job.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(job.id!)}
                            className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
                            title="Delete Role"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    )}
                    <Link
                      to={`/careers/${job.slug}`}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-[10px] px-4 py-2.5 text-xs font-semibold text-white transition-colors shrink-0',
                        idx === 1
                          ? 'bg-brand-600 hover:bg-brand-700'
                          : 'bg-carbon-950 hover:bg-zinc-800 dark:bg-zinc-700 dark:hover:bg-zinc-600',
                      )}
                    >
                      <span>View role</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* General Application CTA Band */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 rounded-[20px] bg-carbon-950 px-8 py-10 sm:px-12 text-white dark:border dark:border-carbon-800">
          <div className="space-y-2 max-w-xl">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-500">
              Don’t See Your Role?
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em]">
              Send us something you’re proud of building.
            </h2>
            <p className="text-sm text-zinc-400">
              Already applied? Track your interview stage anytime in the Candidate Status Portal.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/contact?subject=General%20Engineering%20Application"
              className="inline-flex items-center gap-2 rounded-[10px] bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              <span>Introduce yourself</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/applications"
              className="inline-flex items-center rounded-[10px] border border-carbon-800 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:border-zinc-500"
            >
              Candidate portal
            </Link>
          </div>
        </div>
      </div>

      {/* Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
        title={
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-brand-500" />
            <span>{editingJob ? 'Edit Career Role' : 'Publish New Career Opportunity'}</span>
          </div>
        }
        description={
          editingJob
            ? `Updating role details for ${editingJob.title}`
            : 'Fill in the position requirements, salary bands, and tech stack.'
        }
        size="xl"
      >
        <JobPostingForm
          initialData={editingJob}
          onSuccess={() => {
            closeDrawer();
            refetch();
          }}
          onCancel={closeDrawer}
        />
      </Drawer>
    </div>
  );
}

export default CareersPage;
export { CareersPage as Component };
