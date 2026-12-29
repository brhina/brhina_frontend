import { useState } from 'react';
import { useAnalyticsDashboard } from '../../application/use-cases/useAnalyticsDashboard';
import { AnalyticsDateRangePicker } from '../components/AnalyticsDateRangePicker';
import { OverviewMetricCard } from '../components/OverviewMetricCard';
import { PageViewsChart } from '../components/PageViewsChart';
import { TrafficSourcesPieChart } from '../components/TrafficSourcesPieChart';
import { DeviceBreakdownChart } from '../components/DeviceBreakdownChart';
import { GeoHeatmap } from '../components/GeoHeatmap';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/shared/ui/card';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { HeaderBanner } from '@/layouts/components';

export function AnalyticsPage() {
  const [rangeDays, setRangeDays] = useState<number>(30);

  const { data, isLoading, refetch } = useAnalyticsDashboard(rangeDays);

  const overview = data?.overview;
  const traffic = data?.traffic;
  const topPages = data?.topPages || [];
  const leadSources = data?.leadSources || [];
  const funnel = data?.funnel;

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <HeaderBanner
        title="Telemetry & Analytics"
        description="Production traffic velocity, conversion funnels, visitor demographics, and acquisition channels."
      />

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-concrete-200 bg-white p-4 dark:border-carbon-800 dark:bg-carbon-900">
        <div className="flex items-center gap-2.5">
          <Badge variant="success" size="sm" dot className="font-mono text-[10px] font-bold uppercase tracking-wider">
            Real-Time
          </Badge>
          <span className="text-xs text-graphite-500 dark:text-zinc-400 hidden sm:inline">
            Aggregated real-time clickstream &amp; funnel telemetry.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <AnalyticsDateRangePicker
            value={rangeDays}
            onChange={(days) => setRangeDays(days)}
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="text-xs"
          >
            Refresh Data
          </Button>
        </div>
      </div>

      {/* High-Level Overview Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <OverviewMetricCard
          title="Total Page Views"
          value={overview?.totalPageViews?.toLocaleString() ?? (isLoading ? '...' : '0')}
          subtitle={`Past ${rangeDays} days`}
          change="+14.2%"
          trend="up"
          badge="PV"
        />

        <OverviewMetricCard
          title="Unique Visitors"
          value={overview?.uniqueVisitors?.toLocaleString() ?? (isLoading ? '...' : '0')}
          subtitle="Distinct client sessions"
          change="+8.6%"
          trend="up"
          badge="UV"
        />

        <OverviewMetricCard
          title="Inbound Leads"
          value={overview?.totalLeads?.toLocaleString() ?? (isLoading ? '...' : '0')}
          subtitle="Project inquiries submitted"
          change="+21.4%"
          trend="up"
          badge="CRM"
        />

        <OverviewMetricCard
          title="Conversion Rate"
          value={
            overview?.conversionRate !== undefined
              ? `${overview.conversionRate}%`
              : isLoading
                ? '...'
                : '0.0%'
          }
          subtitle="Visitors to qualified leads"
          change="+3.1%"
          trend="up"
          badge="CVR"
        />
      </div>

      {/* Main Charts Row: Area Traffic Velocity */}
      <PageViewsChart
        totalViews={overview?.totalPageViews ?? 0}
        uniqueVisitors={overview?.uniqueVisitors ?? 0}
        days={rangeDays}
      />

      {/* Acquisition & Footprint Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TrafficSourcesPieChart sources={leadSources} />
        <DeviceBreakdownChart devices={traffic?.devices} />
        <GeoHeatmap countries={traffic?.topCountries} />
      </div>

      {/* Conversion Funnel & Top Pages Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Funnel Card */}
        <Card className="rounded-2xl border-concrete-200 bg-white dark:border-carbon-800 dark:bg-carbon-900">
          <CardHeader>
            <CardTitle className="font-display text-base font-bold text-carbon-950 dark:text-white">
              End-to-End Conversion Funnel
            </CardTitle>
            <CardDescription className="text-xs text-graphite-500 dark:text-zinc-400">
              Visitor drop-off across marketing awareness and discovery milestones
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2.5">
              {[
                { stage: '1. Total Visitors', count: funnel?.visitors ?? overview?.uniqueVisitors ?? 0, color: 'bg-carbon-950 dark:bg-zinc-200' },
                { stage: '2. Page Views Explored', count: funnel?.pageViews ?? overview?.totalPageViews ?? 0, color: 'bg-graphite-600 dark:bg-zinc-400' },
                { stage: '3. CTA Button Interactions', count: funnel?.ctaClicks ?? 0, color: 'bg-sky-500' },
                { stage: '4. Form Inquiries Submitted', count: funnel?.leads ?? overview?.totalLeads ?? 0, color: 'bg-brand-500' },
                { stage: '5. Consultations Booked', count: funnel?.consultations ?? overview?.totalConsultations ?? 0, color: 'bg-emerald-500' },
              ].map((step, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-concrete-100/70 dark:bg-carbon-950/60 border border-concrete-200 dark:border-carbon-800">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${step.color}`} />
                    <span className="text-xs font-semibold text-carbon-950 dark:text-zinc-200">
                      {step.stage}
                    </span>
                  </div>
                  <span className="text-xs font-bold font-mono text-carbon-950 dark:text-white">
                    {step.count.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Pages Table */}
        <Card className="rounded-2xl border-concrete-200 bg-white dark:border-carbon-800 dark:bg-carbon-900">
          <CardHeader>
            <CardTitle className="font-display text-base font-bold text-carbon-950 dark:text-white">
              Top Visited Content &amp; Offerings
            </CardTitle>
            <CardDescription className="text-xs text-graphite-500 dark:text-zinc-400">
              Most visited pages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-concrete-200 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:border-carbon-800 dark:text-zinc-400">
                  <tr>
                    <th className="pb-2.5">Path / Route</th>
                    <th className="pb-2.5 text-right">Page Views</th>
                    <th className="pb-2.5 text-right">Unique Visitors</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-concrete-200 dark:divide-carbon-800">
                  {topPages.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-graphite-500 dark:text-zinc-400">
                        No page views recorded in this period.
                      </td>
                    </tr>
                  ) : (
                    topPages.slice(0, 7).map((item, idx) => (
                      <tr key={idx} className="hover:bg-concrete-100/60 dark:hover:bg-carbon-950/60">
                        <td className="py-2.5 font-mono text-carbon-950 dark:text-zinc-200 truncate max-w-[200px]">
                          {item.page}
                        </td>
                        <td className="py-2.5 text-right font-mono font-semibold text-carbon-950 dark:text-zinc-200">
                          {item.views.toLocaleString()}
                        </td>
                        <td className="py-2.5 text-right font-mono text-graphite-500 dark:text-zinc-400">
                          {item.uniqueVisitors.toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default AnalyticsPage;
export { AnalyticsPage as Component };
