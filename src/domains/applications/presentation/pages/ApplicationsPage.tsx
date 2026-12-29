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
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card';
import {
  SearchFilterBar,
  FilterGroup,
  FilterSelect,
} from '@/shared/ui/filter';
import {
  Users,
  FileCheck2,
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

      {isRecruiter ? (
        /* ================= RECRUITER PIPELINE BOARD ================= */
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
      ) : (
        /* ================= CANDIDATE PUBLIC PORTAL ================= */
        <div className="space-y-12">
          {/* Status Lookup Card */}
          <Card className="border-slate-200 dark:border-slate-800 max-w-2xl mx-auto">
            <CardHeader className="text-center pb-2">
              <div className="h-12 w-12 rounded-full bg-brand-500/10 dark:bg-brand-950/60 flex items-center justify-center mx-auto text-brand-600 dark:text-brand-400 mb-2">
                <FileCheck2 className="h-6 w-6" />
              </div>
              <CardTitle className="text-xl">
                Check Your Application Status
              </CardTitle>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enter your application Reference ID and the email address used during submission to view its current evaluation stage.
              </p>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
              <form onSubmit={handleLookup} className="@container space-y-3">
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
                  <Input
                    type="text"
                    value={lookupApplicationId}
                    onChange={(e) => setLookupApplicationId(e.target.value)}
                    placeholder="Application Reference ID"
                    aria-label="Application Reference ID"
                    required
                  />
                  <Input
                    type="email"
                    value={lookupEmail}
                    onChange={(e) => setLookupEmail(e.target.value)}
                    placeholder="ada@example.com"
                    aria-label="Application Email"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isCheckingStatus}
                  className="w-full sm:w-auto"
                >
                  <span>Check Application Status</span>
                </Button>
              </form>

              {hasSearched && !isCheckingStatus && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  {lookupResult ? (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                          Ref: {lookupResult.applicationId}
                        </span>
                        <ApplicationStatusBadge status={lookupResult.status} />
                      </div>
                      <p className="text-xs text-slate-500">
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
                    <div className="p-4 rounded-xl bg-brand-500/10 dark:bg-brand-950/30 border border-brand-500/20 dark:border-brand-800 text-center text-xs text-brand-800 dark:text-brand-200">
                      {lookupError ||
                        'No active submission matched the provided details. Please verify your Reference ID and email address.'}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Hiring Process Transparency */}
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Our Engineering Hiring Pipeline
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Respecting candidate time with transparent evaluation criteria and zero algorithmic ghosting.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs space-y-2">
                <span className="h-6 w-6 rounded-full bg-brand-500/10 dark:bg-brand-950/60 text-brand-600 font-bold flex items-center justify-center">
                  1
                </span>
                <h4 className="font-bold text-slate-900 dark:text-white">
                  Resume & Work Review
                </h4>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                  Screening of your code artifacts, GitHub repositories, and system design background.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs space-y-2">
                <span className="h-6 w-6 rounded-full bg-brand-500/10 dark:bg-brand-950/60 text-brand-600 font-bold flex items-center justify-center">
                  2
                </span>
                <h4 className="font-bold text-slate-900 dark:text-white">
                  Technical Chat
                </h4>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                  30-minute discussion on distributed systems trade-offs, architecture patterns, and team fit.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs space-y-2">
                <span className="h-6 w-6 rounded-full bg-brand-500/10 dark:bg-brand-950/60 text-brand-600 font-bold flex items-center justify-center">
                  3
                </span>
                <h4 className="font-bold text-slate-900 dark:text-white">
                  Real-World Pairing
                </h4>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                  Hands-on pair programming solving an actual engineering issue or designing an API schema.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs space-y-2">
                <span className="h-6 w-6 rounded-full bg-brand-500/10 dark:bg-brand-950/60 text-brand-600 font-bold flex items-center justify-center">
                  4
                </span>
                <h4 className="font-bold text-slate-900 dark:text-white">
                  Offer & Onboarding
                </h4>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                  Competitive USD compensation proposal, equity grant details, and equipment ordering.
                </p>
              </div>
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
