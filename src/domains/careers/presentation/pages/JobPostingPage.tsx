import { useState } from 'react';
import { useParams, Link } from 'react-router';
import { useAuthStore } from '@/core/auth/auth.store';
import { useJobPosting } from '../../application/use-cases/useJobPosting';
import { JobTypeBadge } from '../components/JobTypeBadge';
import { JobStatusBadge } from '../components/JobStatusBadge';
import { JobRequirementsList } from '../components/JobRequirementsList';
import { JobPostingForm } from '../components/JobPostingForm';
import { JobApplicationForm } from '@/domains/applications/presentation/components/JobApplicationForm';
import { Drawer } from '@/shared/ui/drawer';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card';
import { RevealSection } from '@/shared/ui/motion';
import {
  MapPin,
  DollarSign,
  Calendar,
  Briefcase,
  Edit3,
  FileText,
  Loader2,
} from 'lucide-react';

export function JobPostingPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, hasPermission } = useAuthStore();
  const canManage = Boolean(user?.isAdmin || hasPermission('careers:write'));
  const canViewApplications = Boolean(
    user?.isAdmin || hasPermission('applications:read'),
  );

  const { data: job, isLoading, refetch } = useJobPosting(slug);

  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        <p className="text-sm text-slate-500">Loading role specifications...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
          <Briefcase className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Role Not Found
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The career opportunity you are looking for may have been closed or removed.
        </p>
        <div className="pt-2">
          <Link to="/careers">
            <Button variant="outline" size="sm">
              <span>Back to Open Careers</span>
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Staff Inline Control Header */}
      {canManage && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-brand-500/20 bg-brand-500/10 p-4 dark:border-brand-900/40 dark:bg-brand-950/20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-800 dark:text-brand-300">
              Recruiter Controls:
            </span>
            <JobStatusBadge status={job.status} />
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setIsEditDrawerOpen(true)}
            >
              <span>Edit Role</span>
            </Button>

            {canViewApplications && job.id && (
              <Link to={`/applications?jobId=${job.id}`}>
                <Button
                  variant="outline"
                  size="xs"
                >
                  <span>Candidates ({job.applicationCount})</span>
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Hero Header */}
      <div className="space-y-4 border-b border-concrete-200 dark:border-carbon-800 pb-8">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded-full border border-brand-500/20">
              {job.department}
            </span>
            <JobTypeBadge mode={job.mode} />
            <JobTypeBadge type={job.type} />
            <JobTypeBadge level={job.experienceLevel} />
            {job.isUrgent && (
              <Badge variant="brand" size="sm">
                <span>Urgent Hiring</span>
              </Badge>
            )}
          </div>

          <Button
            variant="ghost"
            size="xs"
            onClick={handleShare}
            className="text-xs text-slate-600 dark:text-slate-300"
          >
            <span>{copiedLink ? 'Copied Link!' : 'Share Position'}</span>
          </Button>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-carbon-950 dark:text-white tracking-[-0.03em]">
          {job.title}
        </h1>

        <div className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm text-graphite-600 dark:text-zinc-400 flex-wrap pt-1">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-brand-500" />
            <span>{job.locationDisplay}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <DollarSign className="h-4 w-4 text-brand-500" />
            <span>{job.salaryRangeFormatted}</span>
          </div>
          {job.publishedAt && (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>
                Posted {new Date(job.publishedAt).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid: Description & Details vs Sidebar / Application Wizard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (7 cols): Description, Requirements, Perks */}
        <div className="lg:col-span-7 space-y-6">
          {/* Overview */}
          <RevealSection>
            <section className="space-y-4 rounded-2xl border border-concrete-200 bg-white p-6 sm:p-8 dark:border-carbon-800 dark:bg-carbon-900">
              <h2 className="font-display text-lg font-bold text-carbon-950 dark:text-white">
                About the role
              </h2>
              <div className="prose prose-zinc dark:prose-invert max-w-none text-sm text-graphite-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                {job.description}
              </div>
            </section>
          </RevealSection>

          {/* Structured Requirements, Nice to Haves, Tech Stack, Benefits */}
          <RevealSection delay={0.05}>
            <JobRequirementsList
              requirements={job.requirements}
              niceToHave={job.niceToHave}
              benefits={job.benefits}
              technologies={job.technologies}
            />
          </RevealSection>
        </div>

        {/* Right Column (5 cols): Quick Apply Box & Role Metadata */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
          {/* Quick Apply Card */}
          <RevealSection delay={0.05}>
            <Card className="border-concrete-200 bg-white dark:border-carbon-800 dark:bg-carbon-900 rounded-2xl shadow-sm">
              <CardHeader className="pb-3 border-b border-concrete-200/80 dark:border-carbon-800">
                <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-mono font-bold text-[10px] uppercase tracking-[0.08em]">
                  <FileText className="h-3.5 w-3.5" />
                  <span>Candidate Application</span>
                </div>
                <CardTitle className="font-display text-lg text-carbon-950 dark:text-white">
                  Apply for this Role
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-5">
                <p className="text-xs text-graphite-600 dark:text-zinc-400 leading-relaxed">
                  Submit your CV/Resume in PDF format. We typically evaluate candidate submissions within 48 business hours.
                </p>

                {job.id ? (
                  <JobApplicationForm
                    jobId={job.id}
                    jobTitle={job.title}
                    onSuccess={() => refetch()}
                  />
                ) : (
                  <div className="text-xs text-graphite-500 dark:text-zinc-400">
                    Applications are currently unavailable for this role.
                  </div>
                )}
              </CardContent>
            </Card>
          </RevealSection>

          {/* Job Overview Metadata */}
          <RevealSection delay={0.1}>
            <Card className="border-concrete-200 bg-concrete-100 dark:border-carbon-800 dark:bg-carbon-900 rounded-2xl">
              <CardContent className="p-5 space-y-3 text-xs">
                <h4 className="font-mono font-bold uppercase tracking-[0.08em] text-[10px] text-graphite-500 dark:text-zinc-400">
                  Position Snapshot
                </h4>
                <div className="space-y-2.5 divide-y divide-concrete-200 dark:divide-carbon-800 text-carbon-900 dark:text-zinc-200">
                  <div className="flex justify-between pt-2">
                    <span className="text-graphite-500 dark:text-zinc-400">Department</span>
                    <span className="font-semibold">{job.department}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-graphite-500 dark:text-zinc-400">Employment Type</span>
                    <span className="font-semibold capitalize">{job.type}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-graphite-500 dark:text-zinc-400">Work Setup</span>
                    <span className="font-semibold capitalize">{job.mode}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-graphite-500 dark:text-zinc-400">Level</span>
                    <span className="font-semibold capitalize">{job.experienceLevel}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-graphite-500 dark:text-zinc-400">Salary Band</span>
                    <span className="font-semibold">{job.salaryRangeFormatted}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </RevealSection>
        </div>
      </div>

      {/* Staff Edit Role Drawer */}
      <Drawer
        isOpen={isEditDrawerOpen}
        onClose={() => setIsEditDrawerOpen(false)}
        title={
          <div className="flex items-center gap-2">
            <Edit3 className="h-5 w-5 text-brand-600" />
            <span>Edit Role: {job.title}</span>
          </div>
        }
        description="Modify role specifications, requirements, compensation, or publication status."
        size="xl"
      >
        <JobPostingForm
          initialData={job}
          onSuccess={() => {
            setIsEditDrawerOpen(false);
            refetch();
          }}
          onCancel={() => setIsEditDrawerOpen(false)}
        />
      </Drawer>
    </div>
  );
}

export default JobPostingPage;
export { JobPostingPage as Component };
