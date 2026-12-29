import { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router';
import { useAuthStore } from '@/core/auth/auth.store';
import { useApplications } from '../../application/use-cases/useApplications';
import { useUpdateApplicationStatus } from '../../application/use-cases/useUpdateApplicationStatus';
import { useDeleteApplication } from '../../application/use-cases/useDeleteApplication';
import { applicationsApi } from '../../infrastructure/applications.api';
import { ApplicationTable } from '../components/ApplicationTable';
import { ApplicationDetailPanel } from '../components/ApplicationDetailPanel';
import { ApplicationStatusBadge } from '../components/ApplicationStatusBadge';
import { Drawer } from '@/shared/ui/drawer';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Badge } from '@/shared/ui/badge';
import {
  SearchFilterBar,
  FilterGroup,
  FilterSelect,
} from '@/shared/ui/filter';
import {
  Users,
  FileCheck2,
  ArrowRight,
} from 'lucide-react';
import type { JobApplicationEntity } from '../../domain/entities/job-application.entity';
import type { ApplicationStatus } from '../../domain/enums/application-status.enum';

const STAGE_TABS: { id: ApplicationStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'All Applicants' },
  { id: 'applied', label: 'Applied' },
  { id: 'screening', label: 'Screening' },
  { id: 'interview', label: 'Interview' },
  { id: 'offer', label: 'Offer' },
  { id: 'hired', label: 'Hired' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'withdrawn', label: 'Withdrawn' },
];

export function ApplicationsPage() {
  const [searchParams] = useSearchParams();
  const urlJobId = searchParams.get('jobId') || '';

  const { user, hasPermission } = useAuthStore();
  const isRecruiter = Boolean(
    user?.isAdmin || hasPermission('applications:read'),
  );

  // Recruiter Filter State
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [jobIdFilter, setJobIdFilter] = useState(urlJobId);
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'rating' | 'experience' | 'name'>('newest');

  // Detail Drawer State
  const [selectedApplication, setSelectedApplication] =
    useState<JobApplicationEntity | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Candidate Public Status Check State
  const [lookupApplicationId, setLookupApplicationId] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupResult, setLookupResult] = useState<{
    applicationId: string;
    status: ApplicationStatus;
    submittedAt?: string;
    updatedAt?: string;
  } | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Queries & Mutations (recruiter/admin pipeline fetch strictly gated)
  const { data, isLoading, refetch } = useApplications(
    {
      status: statusFilter !== 'all' ? statusFilter : undefined,
      jobId: jobIdFilter || undefined,
      search: searchQuery || undefined,
    },
    { enabled: isRecruiter },
  );

  const updateStatusMutation = useUpdateApplicationStatus();
  const deleteMutation = useDeleteApplication();

  const applications = data?.items || [];

  // Pipeline metrics
  const metrics = useMemo(() => {
    const total = applications.length;
    const applied = applications.filter((a) => a.status === 'applied').length;
    const screening = applications.filter(
      (a) => a.status === 'screening',
    ).length;
    const interview = applications.filter(
      (a) => a.status === 'interview',
    ).length;
    const offer = applications.filter((a) => a.status === 'offer').length;
    const hired = applications.filter((a) => a.status === 'hired').length;
    return { total, applied, screening, interview, offer, hired };
  }, [applications]);

  // Active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (statusFilter !== 'all') count++;
    if (jobIdFilter) count++;
    if (sortBy !== 'newest') count++;
    return count;
  }, [statusFilter, jobIdFilter, sortBy]);

  // Active filter chips
  const activeChips = useMemo(() => {
    const chips = [];
    if (searchQuery) {
      chips.push({
        id: 'search',
        label: `Search: "${searchQuery}"`,
        onRemove: () => setSearchQuery(''),
      });
    }
    if (statusFilter !== 'all') {
      const tab = STAGE_TABS.find((t) => t.id === statusFilter);
      chips.push({
        id: 'status',
        label: `Stage: ${tab?.label || statusFilter}`,
        onRemove: () => setStatusFilter('all'),
      });
    }
    if (jobIdFilter) {
      chips.push({
        id: 'jobId',
        label: `Job ID: ${jobIdFilter}`,
        onRemove: () => setJobIdFilter(''),
      });
    }
    if (sortBy !== 'newest') {
      const sortLabels: Record<string, string> = {
        rating: 'Highest Rating',
        experience: 'Most Experience',
        name: 'Candidate Name (A-Z)',
      };
      chips.push({
        id: 'sort',
        label: `Sort: ${sortLabels[sortBy] || sortBy}`,
        onRemove: () => setSortBy('newest'),
      });
    }
    return chips;
  }, [searchQuery, statusFilter, jobIdFilter, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setJobIdFilter('');
    setSortBy('newest');
  };

  const displayedApplications = useMemo(() => {
    let list = [...applications];
    if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'experience') {
      list.sort((a, b) => (b.yearsOfExperience || 0) - (a.yearsOfExperience || 0));
    } else if (sortBy === 'name') {
      list.sort((a, b) => a.fullName.localeCompare(b.fullName));
    }
    return list;
  }, [applications, sortBy]);

  const handleOpenDetail = (app: JobApplicationEntity) => {
    setSelectedApplication(app);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedApplication(null);
  };

  const handleQuickStatusChange = async (
    id: string,
    status: ApplicationStatus,
  ) => {
    await updateStatusMutation.mutateAsync({ id, status });
    refetch();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      await deleteMutation.mutateAsync(id);
      refetch();
    }
  };

  // Candidate public lookup handler
  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    setLookupError(null);
    setLookupResult(null);
    setIsCheckingStatus(true);
    try {
      const result = await applicationsApi.checkStatus(
        lookupApplicationId.trim(),
        lookupEmail.trim(),
      );
      setLookupResult(result);
    } catch {
      setLookupError(
        'No active application matched that Reference ID and email address.',
      );
    } finally {
      setIsCheckingStatus(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {isRecruiter ? (
        /* ================= RECRUITER PIPELINE BOARD ================= */
        <div className="space-y-8">
          {/* Page Header */}
          <div className="pb-6 border-b border-concrete-200 dark:border-carbon-800">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl sm:text-[28px] font-extrabold tracking-[-0.025em] text-carbon-950 dark:text-white">
                Recruitment &amp; Candidate Pipeline
              </h1>
              <Badge variant="brand" size="sm" dot className="font-mono text-[10px] font-bold uppercase tracking-wider">
                Talent Engine
              </Badge>
            </div>
            <p className="text-sm text-graphite-600 dark:text-zinc-400 mt-1 max-w-2xl">
              Streamlined candidate evaluation, resume screening, and hiring stage progression.
            </p>
          </div>

          <div className="space-y-6">
          {/* Pipeline Stage Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <div className="p-4 rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-white dark:bg-carbon-900">
              <span className="font-mono text-[10px] font-bold text-graphite-500 dark:text-zinc-400 uppercase tracking-[0.06em]">
                Total Pipeline
              </span>
              <p className="font-display text-2xl font-extrabold tracking-[-0.02em] text-carbon-950 dark:text-white mt-1">
                {metrics.total}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-white dark:bg-carbon-900">
              <span className="font-mono text-[10px] font-bold text-graphite-500 dark:text-zinc-400 uppercase tracking-[0.06em]">
                New Applied
              </span>
              <p className="font-display text-2xl font-extrabold tracking-[-0.02em] text-sky-600 dark:text-sky-400 mt-1">
                {metrics.applied}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-white dark:bg-carbon-900">
              <span className="font-mono text-[10px] font-bold text-graphite-500 dark:text-zinc-400 uppercase tracking-[0.06em]">
                Screening
              </span>
              <p className="font-display text-2xl font-extrabold tracking-[-0.02em] text-brand-600 dark:text-brand-400 mt-1">
                {metrics.screening}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-white dark:bg-carbon-900">
              <span className="font-mono text-[10px] font-bold text-graphite-500 dark:text-zinc-400 uppercase tracking-[0.06em]">
                Interviewing
              </span>
              <p className="font-display text-2xl font-extrabold tracking-[-0.02em] text-amber-600 dark:text-amber-400 mt-1">
                {metrics.interview}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-white dark:bg-carbon-900">
              <span className="font-mono text-[10px] font-bold text-graphite-500 dark:text-zinc-400 uppercase tracking-[0.06em]">
                Offers Out
              </span>
              <p className="font-display text-2xl font-extrabold tracking-[-0.02em] text-emerald-600 dark:text-emerald-400 mt-1">
                {metrics.offer}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-carbon-800 bg-carbon-950 text-white">
              <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase tracking-[0.06em]">
                Hired
              </span>
              <p className="font-display text-2xl font-extrabold tracking-[-0.02em] text-white mt-1">
                {metrics.hired}
              </p>
            </div>
          </div>

          {/* Search & Expandable Filters */}
          <SearchFilterBar
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search applicants by name, email, or company..."
            isFilterExpanded={isFilterExpanded}
            onToggleFilter={() => setIsFilterExpanded((prev) => !prev)}
            activeFilterCount={activeFilterCount}
            activeChips={activeChips}
            onClearAllFilters={handleResetFilters}
            resultsSummary={
              <span className="text-xs text-slate-500 font-medium">
                Showing <span className="font-semibold text-slate-700 dark:text-slate-300">{displayedApplications.length}</span> candidates
              </span>
            }
            actions={
              <Link to="/careers">
                <Button variant="outline" size="sm" className="shrink-0">
                  <span>Browse Open Roles</span>
                </Button>
              </Link>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 pt-2">
              <FilterGroup label="Pipeline Stage" count={statusFilter !== 'all' ? 1 : undefined}>
                <FilterSelect
                  aria-label="Filter candidates by pipeline stage"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | 'all')}
                  options={STAGE_TABS.map((stage) => ({
                    value: stage.id,
                    label: stage.label,
                  }))}
                />
              </FilterGroup>

              <FilterGroup label="Sort Candidates" count={sortBy !== 'newest' ? 1 : undefined}>
                <FilterSelect
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'newest' | 'rating' | 'experience' | 'name')}
                  options={[
                    { value: 'newest', label: 'Newest Submissions' },
                    { value: 'rating', label: 'Highest Rating' },
                    { value: 'experience', label: 'Most Experience' },
                    { value: 'name', label: 'Candidate Name (A-Z)' },
                  ]}
                />
              </FilterGroup>

              {jobIdFilter && (
                <FilterGroup label="Job Reference" count={1}>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-brand-500/10 dark:bg-brand-950/40 border border-brand-500/20 dark:border-brand-800 text-xs">
                    <span className="font-medium text-brand-700 dark:text-brand-300 truncate">
                      Job ID: {jobIdFilter}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setJobIdFilter('')}
                      className="h-6 px-2 text-xs text-brand-500 hover:text-brand-600"
                    >
                      Clear
                    </Button>
                  </div>
                </FilterGroup>
              )}
            </div>
          </SearchFilterBar>

          {/* Table */}
          <ApplicationTable
            applications={displayedApplications}
            isLoading={isLoading}
            onViewDetail={handleOpenDetail}
            onUpdateStatus={handleQuickStatusChange}
            onDelete={handleDelete}
          />
          </div>
        </div>
      ) : (
        /* ================= CANDIDATE PUBLIC PORTAL ================= */
        <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-8 lg:gap-12 py-2">
          {/* Left: Overview & Hiring Steps */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <Badge
                variant="brand"
                size="sm"
                dot
                className="font-mono text-[10px] font-bold uppercase tracking-wider"
              >
                Application Status
              </Badge>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-carbon-950 dark:text-white">
                Check your application status
              </h1>
              <p className="text-sm text-graphite-600 dark:text-zinc-300 leading-relaxed">
                Enter your reference ID and the email you used to apply to see your current stage.
              </p>
            </div>

            <div className="rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-concrete-50/70 dark:bg-carbon-900/60 p-5 space-y-4">
              <h2 className="font-display text-sm font-bold text-carbon-950 dark:text-white">
                How our hiring process works
              </h2>
              <ol className="space-y-3">
                {[
                  {
                    step: '1',
                    title: 'Application review',
                    desc: 'We review your resume, portfolio, or sample work.',
                  },
                  {
                    step: '2',
                    title: 'Intro chat',
                    desc: 'A 30-minute conversation about the role and how we work.',
                  },
                  {
                    step: '3',
                    title: 'Practical session',
                    desc: 'Work through a realistic task together with the team.',
                  },
                  {
                    step: '4',
                    title: 'Offer',
                    desc: 'Clear compensation details and onboarding schedule.',
                  },
                ].map((item) => (
                  <li key={item.step} className="flex items-start gap-3">
                    <span className="mt-0.5 h-5 w-5 rounded-full bg-brand-500/10 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                      {item.step}
                    </span>
                    <div className="text-xs leading-relaxed">
                      <span className="font-semibold text-carbon-900 dark:text-white">
                        {item.title}
                      </span>
                      <span className="text-graphite-600 dark:text-zinc-400">
                        {' '}— {item.desc}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="pt-1">
              <Link
                to="/careers"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors"
              >
                <span>Browse open roles</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right: Status Lookup Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-concrete-200 dark:border-carbon-800 bg-white dark:bg-carbon-900 p-6 sm:p-8 space-y-6">
              <div className="flex items-start gap-3.5 pb-5 border-b border-concrete-200 dark:border-carbon-800">
                <div className="h-10 w-10 rounded-xl bg-brand-500/10 dark:bg-brand-500/15 flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
                  <FileCheck2 className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-carbon-950 dark:text-white">
                    Look up your submission
                  </h2>
                  <p className="text-xs text-graphite-600 dark:text-zinc-400">
                    Use the reference ID from your confirmation email and the email address on your application.
                  </p>
                </div>
              </div>

              <form onSubmit={handleLookup} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    type="text"
                    label="Reference ID"
                    value={lookupApplicationId}
                    onChange={(e) => setLookupApplicationId(e.target.value)}
                    placeholder="e.g. APP-1234"
                    aria-label="Application Reference ID"
                    required
                  />
                  <Input
                    type="email"
                    label="Email address"
                    value={lookupEmail}
                    onChange={(e) => setLookupEmail(e.target.value)}
                    placeholder="you@example.com"
                    aria-label="Application Email"
                    required
                  />
                </div>

                <div className="pt-1">
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isCheckingStatus}
                    className="w-full sm:w-auto"
                  >
                    <span>Check Status</span>
                  </Button>
                </div>
              </form>

              {hasSearched && !isCheckingStatus && (
                <div className="pt-4 border-t border-concrete-200 dark:border-carbon-800">
                  {lookupResult ? (
                    <div className="p-4 rounded-xl bg-concrete-50 dark:bg-carbon-950/60 border border-concrete-200 dark:border-carbon-800 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-carbon-900 dark:text-zinc-200 truncate">
                          Ref: {lookupResult.applicationId}
                        </span>
                        <ApplicationStatusBadge status={lookupResult.status} />
                      </div>
                      <p className="text-xs text-graphite-600 dark:text-zinc-400">
                        Submitted on{' '}
                        {lookupResult.submittedAt
                          ? new Date(lookupResult.submittedAt).toLocaleDateString()
                          : 'Recent'}
                        {lookupResult.updatedAt
                          ? ` • Last updated ${new Date(lookupResult.updatedAt).toLocaleDateString()}`
                          : ''}
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-brand-500/10 dark:bg-brand-950/30 border border-brand-500/20 dark:border-brand-800 text-xs text-brand-800 dark:text-brand-200">
                      {lookupError ||
                        'No application matched those details. Please check your reference ID and email address.'}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Recruiter Candidate Detail Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        title={
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-brand-500" />
            <span>Candidate Evaluation & Scorecard</span>
          </div>
        }
        description="Review candidate resume, update rating, schedule interviews, and progress hiring status."
        size="xl"
      >
        {selectedApplication && (
          <ApplicationDetailPanel
            application={selectedApplication}
            onClose={handleCloseDrawer}
            onRefresh={() => refetch()}
          />
        )}
      </Drawer>
    </div>
  );
}

export default ApplicationsPage;
export { ApplicationsPage as Component };
