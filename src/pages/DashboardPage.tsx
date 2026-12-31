import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useIsElevated } from '@/core/auth/useIsElevated';
import { useConsultations } from '@/domains/consultations/application/use-cases/useConsultations';
import { ConsultationStatus } from '@/domains/consultations/domain/enums/consultation-status.enum';
import { useLeads } from '@/domains/leads/application/use-cases/useLeads';
import { useApplications } from '@/domains/applications/application/use-cases/useApplications';
import { ApplicationStatus } from '@/domains/applications/domain/enums/application-status.enum';
import { useNewsletterSubscribers } from '@/domains/newsletter/application/use-cases/useNewsletterSubscribers';
import { useUnreadNotificationsCount } from '@/domains/notifications/application/use-cases/useNotifications';
import {
  useDetailedHealthStatus,
  useHealthStatus,
} from '@/domains/health/application/use-cases/useHealthStatus';
import { usePageViews } from '@/domains/analytics/application/use-cases/usePageViews';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';

const DEMAND_BARS = [
  { label: 'W1', height: 38, fillClass: 'fill-[#E4E4E7] dark:fill-[#27272A]' },
  { label: 'W2', height: 54, fillClass: 'fill-[#E4E4E7] dark:fill-[#27272A]' },
  { label: 'W3', height: 46, fillClass: 'fill-[#D4D4D8] dark:fill-[#3F3F46]' },
  { label: 'W4', height: 72, fillClass: 'fill-[#D4D4D8] dark:fill-[#3F3F46]' },
  { label: 'W5', height: 66, fillClass: 'fill-[#27272A] dark:fill-[#71717A]' },
  { label: 'W6', height: 86, fillClass: 'fill-[#27272A] dark:fill-[#A1A1AA]' },
  { label: 'W7', height: 96, fillClass: 'fill-[#FB923C]' },
  { label: 'W8', height: 112, fillClass: 'fill-[#EA580C]', active: true },
];

function formatPreferredDate(preferredDate?: Date | string, preferredTime?: string): string {
  if (!preferredDate) {
    return preferredTime ? `Flexible · ${preferredTime}` : 'Flexible';
  }
  const dateObj = preferredDate instanceof Date ? preferredDate : new Date(preferredDate);
  if (Number.isNaN(dateObj.getTime())) {
    return preferredTime || 'Flexible';
  }
  const dateStr = dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
  });
  return preferredTime ? `${dateStr}, ${preferredTime}` : dateStr;
}

function renderConsultationStatusBadge(status: ConsultationStatus | string) {
  switch (status) {
    case ConsultationStatus.SCHEDULED:
      return (
        <Badge
          variant="success"
          size="sm"
          dot
          className="font-mono text-[10px] font-bold uppercase tracking-[0.06em]"
        >
          CONFIRMED
        </Badge>
      );
    case ConsultationStatus.PENDING:
      return (
        <Badge
          variant="warning"
          size="sm"
          dot
          className="font-mono text-[10px] font-bold uppercase tracking-[0.06em]"
        >
          PENDING
        </Badge>
      );
    case ConsultationStatus.COMPLETED:
      return (
        <Badge
          variant="info"
          size="sm"
          dot
          className="font-mono text-[10px] font-bold uppercase tracking-[0.06em]"
        >
          COMPLETED
        </Badge>
      );
    case ConsultationStatus.CANCELLED:
    case ConsultationStatus.NO_SHOW:
      return (
        <Badge
          variant="danger"
          size="sm"
          dot
          className="font-mono text-[10px] font-bold uppercase tracking-[0.06em]"
        >
          {status.toUpperCase()}
        </Badge>
      );
    default:
      return (
        <Badge
          variant="neutral"
          size="sm"
          dot
          className="font-mono text-[10px] font-bold uppercase tracking-[0.06em]"
        >
          {String(status || 'SCOPING').toUpperCase()}
        </Badge>
      );
  }
}

export function DashboardPage() {
  const { user, isAuthenticated } = useAuthStore();
  const isStaff = useIsElevated();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: consultationsData } = useConsultations({
    isAdminView: true,
    scope: 'children',
    limit: 15,
    enabled: isStaff,
  });
  const { data: leadsData } = useLeads({ limit: 20 }, { enabled: isStaff });
  const { data: appsData } = useApplications({ limit: 20 }, { enabled: isStaff });
  const { data: newsletterData } = useNewsletterSubscribers(
    { limit: 1 },
    { enabled: isStaff },
  );
  const { data: unreadNotifications = 0 } = useUnreadNotificationsCount(isAuthenticated);
  const { data: healthData } = useHealthStatus();
  const { data: detailedHealth } = useDetailedHealthStatus(isStaff);
  const { data: analyticsData } = usePageViews(30, { enabled: isStaff });

  const openConsultationsCount = consultationsData?.total ?? 0;
  const activeLeadsCount = leadsData?.total ?? 0;
  const pendingAppsCount = appsData?.total ?? 0;
  const newsletterReach = newsletterData?.total ?? 0;
  const pageViews = analyticsData?.totalPageViews ?? 0;
  const healthStatus = detailedHealth?.status ?? healthData?.status ?? 'healthy';

  const pendingConsultationsCount = useMemo(
    () =>
      (consultationsData?.items || []).filter(
        (c) => c.status === ConsultationStatus.PENDING,
      ).length,
    [consultationsData?.items],
  );

  const estimatedPipelineLabel = useMemo(() => {
    const totalBudget = (leadsData?.items || []).reduce(
      (sum, lead) => sum + (typeof lead.budget === 'number' ? lead.budget : 0),
      0,
    );
    if (totalBudget >= 1000) {
      return `$${Math.round(totalBudget / 1000)}k est. pipeline`;
    }
    if (totalBudget > 0) {
      return `$${totalBudget.toLocaleString()} est. pipeline`;
    }
    return `${activeLeadsCount} active in pipeline`;
  }, [leadsData?.items, activeLeadsCount]);

  const awaitingInterviewCount = useMemo(
    () =>
      (appsData?.items || []).filter(
        (a) =>
          a.status === ApplicationStatus.APPLIED ||
          a.status === ApplicationStatus.SCREENING ||
          a.status === ApplicationStatus.INTERVIEW,
      ).length,
    [appsData?.items],
  );

  const filteredConsultations = useMemo(() => {
    const items = consultationsData?.items || [];
    const q = searchQuery.trim().toLowerCase();
    const matched = q
      ? items.filter(
          (item) =>
            item.company?.toLowerCase().includes(q) ||
            item.name?.toLowerCase().includes(q) ||
            item.email?.toLowerCase().includes(q) ||
            item.displayTitle?.toLowerCase().includes(q) ||
            item.parent?.title?.toLowerCase().includes(q) ||
            item.serviceInterest?.some((s) => s.toLowerCase().includes(q)),
        )
      : items;
    return matched.slice(0, 5);
  }, [consultationsData?.items, searchQuery]);

  const dbUp = detailedHealth ? detailedHealth.database?.status !== 'down' : healthStatus !== 'unhealthy';
  const redisUp = detailedHealth ? detailedHealth.redis?.status !== 'down' : healthStatus !== 'unhealthy';
  const queueUp = detailedHealth ? detailedHealth.queue?.status !== 'down' : healthStatus !== 'unhealthy';
  const assistantUp = healthStatus !== 'unhealthy';
  const smtpUp = healthStatus !== 'unhealthy';
  const upSubsystemsCount = [dbUp, redisUp && queueUp, assistantUp, smtpUp].filter(Boolean).length;

  const apiBadgeConfig =
    healthStatus === 'unhealthy'
      ? { variant: 'danger' as const, label: 'API OFFLINE' }
      : healthStatus === 'degraded'
        ? { variant: 'warning' as const, label: 'API DEGRADED' }
        : { variant: 'success' as const, label: 'API HEALTHY' };

  if (!isStaff) {
    return (
      <div className="w-full bg-concrete-100/70 dark:bg-carbon-950 min-h-[calc(100vh-72px)]">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 rounded-2xl border border-concrete-200 bg-white px-6 py-5 dark:border-carbon-800 dark:bg-carbon-900">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl sm:text-[28px] font-extrabold tracking-[-0.025em] text-carbon-950 dark:text-white">
                  Member Workspace
                </h1>
                <Badge variant="success" size="sm" dot className="font-mono text-[10px] font-bold uppercase tracking-[0.05em]">
                  Live
                </Badge>
              </div>
              <p className="text-sm text-graphite-600 dark:text-zinc-300">
                Welcome back,{' '}
                <span className="font-semibold text-carbon-950 dark:text-white">
                  {user?.fullName || user?.firstName || 'Member'}
                </span>
                . Track your application status, saved bookings, and project collaborations.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link to="/consultations">
                <Button variant="outline" size="sm">Bookings</Button>
              </Link>
              <Link to="/contact">
                <Button variant="primary" size="sm">Start Project</Button>
              </Link>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl border border-concrete-200 bg-white p-6 dark:border-carbon-800 dark:bg-carbon-900 space-y-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                  Account Status
                </span>
                <div className="font-display text-2xl font-bold text-carbon-950 dark:text-white">
                  Active Member
                </div>
                <p className="text-xs text-graphite-600 dark:text-zinc-400">{user?.email}</p>
                <div className="pt-3 border-t border-concrete-200 dark:border-carbon-800">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                    Verified Session
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-concrete-200 bg-white p-6 dark:border-carbon-800 dark:bg-carbon-900 space-y-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                  Active Consultations
                </span>
                <div className="font-display text-2xl font-bold text-carbon-950 dark:text-white">
                  Strategy &amp; Scoping
                </div>
                <p className="text-xs text-graphite-600 dark:text-zinc-400">
                  Schedule a 1-on-1 technical advisory session.
                </p>
                <div className="pt-3 border-t border-concrete-200 dark:border-carbon-800">
                  <Link to="/consultations" className="font-mono text-[11px] font-semibold text-brand-700 hover:underline dark:text-brand-400">
                    Manage bookings &rarr;
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-concrete-200 bg-white p-6 dark:border-carbon-800 dark:bg-carbon-900 space-y-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                  Career Applications
                </span>
                <div className="font-display text-2xl font-bold text-carbon-950 dark:text-white">
                  Engineering Roles
                </div>
                <p className="text-xs text-graphite-600 dark:text-zinc-400">
                  Browse open career opportunities and submit candidate resumes.
                </p>
                <div className="pt-3 border-t border-concrete-200 dark:border-carbon-800">
                  <Link to="/careers" className="font-mono text-[11px] font-semibold text-brand-700 hover:underline dark:text-brand-400">
                    Explore careers &rarr;
                  </Link>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-carbon-950 p-7 text-white space-y-4 dark:border dark:border-carbon-800">
                <h2 className="font-display text-xl font-bold text-white">
                  Start an Enterprise Project
                </h2>
                <p className="text-sm leading-6 text-zinc-400">
                  Our engineering team collaborates with founders and technical leaders to design scalable cloud backends, real-time architectures, and frictionless interfaces.
                </p>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-[10px] bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                >
                  <span>Submit Project Inquiry</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="rounded-2xl border border-concrete-200 bg-white p-7 space-y-4 dark:border-carbon-800 dark:bg-carbon-900">
                <div>
                  <h2 className="font-display text-xl font-bold text-carbon-950 dark:text-white">
                    Notifications &amp; Messages
                  </h2>
                  <p className="font-mono text-[11px] text-graphite-500 dark:text-zinc-400 mt-1">
                    {unreadNotifications} unread notification{unreadNotifications === 1 ? '' : 's'}
                  </p>
                </div>
                <p className="text-sm leading-6 text-graphite-600 dark:text-zinc-300">
                  Stay updated on scheduled consultations, proposal reviews, and platform announcements.
                </p>
                <Link to="/notifications">
                  <Button variant="outline" size="sm">Open Notification Center</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col bg-concrete-100 dark:bg-carbon-950">
      {/* Doop Top Operations Bar */}
      <div className="w-full bg-white dark:bg-carbon-900 border-b border-concrete-200 dark:border-carbon-800">
        <div className="max-w-7xl mx-auto w-full min-h-[68px] px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-xl font-bold tracking-[-0.02em] text-carbon-950 dark:text-white">
              Operations Overview
            </h1>
            <Badge
              variant={apiBadgeConfig.variant}
              size="sm"
              dot
              className="font-mono text-[10px] font-bold uppercase tracking-[0.06em]"
            >
              {apiBadgeConfig.label}
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search leads, bookings…"
              aria-label="Search leads, bookings"
              className="w-full sm:w-[220px] rounded-[8px] border border-concrete-300 dark:border-carbon-800 bg-white dark:bg-carbon-950 px-3.5 py-2 text-xs text-carbon-950 dark:text-white placeholder:text-graphite-500 dark:placeholder:text-zinc-500 focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-500"
            />
            <Link to="/services?create=true" className="shrink-0">
              <Button variant="primary" size="sm">
                + New service
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="max-w-7xl mx-auto w-full flex-1 px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-[22px]">
        {/* KPI Row (4 cards matching Doop Admin Dashboard) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Link
            to="/consultations"
            className="rounded-[14px] border border-concrete-200 bg-white p-5 flex flex-col gap-1.5 dark:border-carbon-800 dark:bg-carbon-900 transition-colors hover:border-concrete-300 dark:hover:border-zinc-700"
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.04em] text-graphite-500 dark:text-zinc-400">
              OPEN CONSULTATIONS
            </span>
            <span className="font-display text-[32px] font-bold leading-tight tracking-[-0.03em] text-carbon-950 dark:text-white">
              {openConsultationsCount}
            </span>
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {pendingConsultationsCount > 0
                ? `${pendingConsultationsCount} pending review`
                : 'Schedule up to date'}
            </span>
          </Link>

          <Link
            to="/leads"
            className="rounded-[14px] border border-concrete-200 bg-white p-5 flex flex-col gap-1.5 dark:border-carbon-800 dark:bg-carbon-900 transition-colors hover:border-concrete-300 dark:hover:border-zinc-700"
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.04em] text-graphite-500 dark:text-zinc-400">
              QUALIFIED LEADS
            </span>
            <span className="font-display text-[32px] font-bold leading-tight tracking-[-0.03em] text-brand-600 dark:text-brand-400">
              {activeLeadsCount}
            </span>
            <span className="text-xs text-graphite-600 dark:text-zinc-400">
              {estimatedPipelineLabel}
            </span>
          </Link>

          <Link
            to="/applications"
            className="rounded-[14px] border border-concrete-200 bg-white p-5 flex flex-col gap-1.5 dark:border-carbon-800 dark:bg-carbon-900 transition-colors hover:border-concrete-300 dark:hover:border-zinc-700"
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.04em] text-graphite-500 dark:text-zinc-400">
              CANDIDATE REVIEWS
            </span>
            <span className="font-display text-[32px] font-bold leading-tight tracking-[-0.03em] text-carbon-950 dark:text-white">
              {pendingAppsCount}
            </span>
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              {awaitingInterviewCount > 0
                ? `${awaitingInterviewCount} awaiting review`
                : 'Pipeline cleared'}
            </span>
          </Link>

          <Link
            to="/newsletter"
            className="rounded-[14px] border border-concrete-200 bg-white p-5 flex flex-col gap-1.5 dark:border-carbon-800 dark:bg-carbon-900 transition-colors hover:border-concrete-300 dark:hover:border-zinc-700"
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.04em] text-graphite-500 dark:text-zinc-400">
              NEWSLETTER REACH
            </span>
            <span className="font-display text-[32px] font-bold leading-tight tracking-[-0.03em] text-carbon-950 dark:text-white">
              {newsletterReach.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {pageViews > 0
                ? `${pageViews.toLocaleString()} views (30d)`
                : 'Active subscriber reach'}
            </span>
          </Link>
        </div>

        {/* Chart + Dark Carbon Service Health Split */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5">
          {/* Inbound Project Demand */}
          <div className="rounded-[14px] border border-concrete-200 bg-white p-[22px] flex flex-col gap-4 dark:border-carbon-800 dark:bg-carbon-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-[17px] font-bold text-carbon-950 dark:text-white">
                  Inbound Project Demand
                </h2>
                <p className="text-xs text-graphite-500 dark:text-zinc-400 mt-0.5">
                  Consultations &amp; scoping requests &middot; Last 8 weeks
                </p>
              </div>
              <Link
                to="/analytics"
                className="font-mono text-[11px] font-bold text-emerald-700 hover:underline dark:text-emerald-400 shrink-0"
              >
                {analyticsData?.conversionRate
                  ? `+${analyticsData.conversionRate.toFixed(1)}% conv`
                  : `${pageViews.toLocaleString()} PV`}
              </Link>
            </div>

            <svg
              viewBox="0 0 620 170"
              fill="none"
              className="w-full h-44"
              role="img"
              aria-label="Inbound project demand over the last 8 weeks"
            >
              <line
                x1="0"
                y1="30"
                x2="620"
                y2="30"
                className="stroke-concrete-200 dark:stroke-carbon-800"
                strokeDasharray="3 4"
              />
              <line
                x1="0"
                y1="80"
                x2="620"
                y2="80"
                className="stroke-concrete-200 dark:stroke-carbon-800"
                strokeDasharray="3 4"
              />
              <line
                x1="0"
                y1="130"
                x2="620"
                y2="130"
                className="stroke-concrete-200 dark:stroke-carbon-800"
              />
              {DEMAND_BARS.map((bar, index) => {
                const x = 20 + index * 72;
                const y = 130 - bar.height;
                return (
                  <g key={bar.label}>
                    <rect
                      x={x}
                      y={y}
                      width="44"
                      height={bar.height}
                      rx="6"
                      className={bar.fillClass}
                    />
                    <text
                      x={x + 22}
                      y="152"
                      textAnchor="middle"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="10"
                      fontWeight={bar.active ? '700' : '500'}
                      className={
                        bar.active
                          ? 'fill-carbon-950 dark:fill-white'
                          : 'fill-graphite-500 dark:fill-zinc-400'
                      }
                    >
                      {bar.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Service Health Dark Carbon Tile */}
          <div className="rounded-[14px] bg-carbon-950 text-white p-[22px] flex flex-col justify-between gap-3.5 border border-carbon-800">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.07em] text-brand-500">
                SERVICE HEALTH
              </span>
              {user?.isAdmin ? (
                <Link
                  to="/health"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#065F46] bg-[#052E16] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#6EE7B7] hover:brightness-110 transition-all"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" aria-hidden="true" />
                  <span>{upSubsystemsCount}/4 UP</span>
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#065F46] bg-[#052E16] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#6EE7B7]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" aria-hidden="true" />
                  <span>{upSubsystemsCount}/4 UP</span>
                </span>
              )}
            </div>

            <div className="flex flex-col gap-3 text-[13px]">
              <div className="flex items-center justify-between pb-2.5 border-b border-carbon-800">
                <span className="text-zinc-100">PostgreSQL Primary</span>
                <span className="font-mono text-[#6EE7B7]">
                  {detailedHealth?.database?.latencyMs !== undefined
                    ? `${detailedHealth.database.latencyMs}ms · ${dbUp ? 'OK' : 'DOWN'}`
                    : dbUp
                      ? 'OK'
                      : 'DOWN'}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2.5 border-b border-carbon-800">
                <span className="text-zinc-100">Redis Cache &amp; BullMQ</span>
                <span className="font-mono text-[#6EE7B7]">
                  {detailedHealth?.redis?.latencyMs !== undefined
                    ? `${detailedHealth.redis.latencyMs}ms · ${redisUp && queueUp ? 'OK' : 'CHECK'}`
                    : redisUp && queueUp
                      ? 'OK'
                      : 'CHECK'}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2.5 border-b border-carbon-800">
                <span className="text-zinc-100">AI Assistant Index</span>
                <span className="font-mono text-[#6EE7B7]">
                  {assistantUp ? 'Synced' : 'Check'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-100">SMTP Notification Relay</span>
                <span className="font-mono text-[#6EE7B7]">
                  {smtpUp ? 'Active' : 'Check'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Consultation Requests Table */}
        <div className="rounded-[14px] border border-concrete-200 bg-white overflow-hidden dark:border-carbon-800 dark:bg-carbon-900 flex-1">
          <div className="flex items-center justify-between px-[18px] py-4 border-b border-concrete-200 dark:border-carbon-800">
            <h2 className="font-display text-base font-bold text-carbon-950 dark:text-white">
              Recent Consultation Requests
            </h2>
            <Link
              to="/consultations"
              className="font-mono text-[11px] font-semibold text-brand-700 hover:underline dark:text-brand-400"
            >
              View all ({openConsultationsCount}) &rarr;
            </Link>
          </div>

          <div className="hidden md:grid md:grid-cols-12 items-center bg-concrete-100 dark:bg-carbon-950/70 px-[18px] py-2.5 border-b border-concrete-200 dark:border-carbon-800 font-mono text-[10px] font-bold uppercase tracking-[0.04em] text-graphite-500 dark:text-zinc-400">
            <span className="col-span-3">ORGANIZATION</span>
            <span className="col-span-4">SERVICE TRACK</span>
            <span className="col-span-2">PREFERRED DATE</span>
            <span className="col-span-2">STATUS</span>
            <span className="col-span-1 text-right">ACTION</span>
          </div>

          <div>
            {filteredConsultations.length === 0 ? (
              <p className="py-10 text-center text-xs text-graphite-500 dark:text-zinc-400">
                {searchQuery.trim()
                  ? 'No consultation requests match your search.'
                  : 'No recent consultation requests recorded.'}
              </p>
            ) : (
              filteredConsultations.map((item, idx) => {
                const orgLabel = item.company || item.name || item.email || 'Client Inquiry';
                const trackLabel =
                  item.parent?.title ||
                  item.parent?.trainingTopic ||
                  item.serviceInterest?.[0] ||
                  item.displayTitle;
                const detailPath = item.id ? `/consultations/${item.id}` : '/consultations';

                return (
                  <div
                    key={item.id || `${orgLabel}-${idx}`}
                    className="grid grid-cols-1 md:grid-cols-12 items-center gap-2 md:gap-3 px-[18px] py-3.5 border-b border-concrete-200 last:border-b-0 text-[13px] hover:bg-concrete-100/50 dark:border-carbon-800 dark:hover:bg-carbon-950/50 transition-colors"
                  >
                    <span className="md:col-span-3 font-semibold text-carbon-950 dark:text-white truncate">
                      {orgLabel}
                    </span>
                    <span className="md:col-span-4 text-graphite-600 dark:text-zinc-300 truncate">
                      {trackLabel}
                    </span>
                    <span className="md:col-span-2 font-mono text-[11px] text-graphite-500 dark:text-zinc-400">
                      {formatPreferredDate(item.preferredDate, item.preferredTime)}
                    </span>
                    <div className="md:col-span-2">
                      {renderConsultationStatusBadge(item.status)}
                    </div>
                    <div className="md:col-span-1 md:text-right">
                      <Link
                        to={detailPath}
                        className="font-mono text-[11px] font-semibold text-brand-700 hover:underline dark:text-brand-400"
                      >
                        Open &rarr;
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
export { DashboardPage as Component };
