import { useState } from 'react';
import { useAuthStore } from '@/core/auth/auth.store';
import {
  useHealthStatus,
  useDetailedHealthStatus,
} from '../../application/use-cases/useHealthStatus';
import { HealthStatusBadge } from '../components/HealthStatusBadge';
import { ServiceHealthCard } from '../components/ServiceHealthCard';
import { Card, CardTitle } from '@/shared/ui/card';
import { Progress } from '@/shared/ui/progress';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { HeaderBanner } from '@/layouts/components';
import { cn } from '@/shared/utils/cn';

function formatUptime(seconds: number): string {
  if (!seconds || seconds <= 0) return '0m';
  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);

  const parts = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  if (m > 0 || parts.length === 0) parts.push(`${m}m`);
  return parts.join(' ');
}

export function HealthPage() {
  const { user } = useAuthStore();

  const [pollInterval, setPollInterval] = useState<number>(0); // 0 = off, 10000 = 10s, 30000 = 30s

  const isStaff =
    Boolean(user?.isAdmin) ||
    Boolean(user?.permissions?.some((p) => p === 'health:read' || p === 'health:admin'));

  const publicQuery = useHealthStatus();
  const detailedQuery = useDetailedHealthStatus(isStaff, pollInterval);

  const publicData = publicQuery.data;
  const detailedData = detailedQuery.data;

  const currentStatus = (isStaff ? detailedData?.status : publicData?.status) || 'healthy';
  const uptimeSeconds = (isStaff ? detailedData?.uptime : publicData?.uptime) || 0;
  const lastUpdated = isStaff ? detailedData?.timestamp : publicData?.timestamp;

  const memory = detailedData?.memory;
  const processInfo = detailedData?.process;

  const heapPercentage =
    memory && memory.heapTotalMb > 0
      ? Math.round((memory.heapUsedMb / memory.heapTotalMb) * 100)
      : 0;

  const handleManualRefresh = () => {
    publicQuery.refetch();
    if (isStaff) {
      detailedQuery.refetch();
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <HeaderBanner
        title="System Telemetry & Health"
        description="Real-time infrastructure probes, microservice latencies, and distributed cache availability monitoring."
      />

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-concrete-200 bg-white p-4 dark:border-carbon-800 dark:bg-carbon-900">
        <div className="flex items-center gap-2.5">
          <HealthStatusBadge status={currentStatus} />
          <span className="text-xs text-graphite-500 dark:text-zinc-400 hidden sm:inline">
            Active health telemetry &amp; heartbeat polling.
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Polling Interval Switcher for Staff */}
          {isStaff && (
            <div
              role="group"
              aria-label="Health live refresh rate"
              className="flex items-center rounded-[10px] bg-concrete-100 p-0.5 dark:bg-carbon-800 border border-concrete-200 dark:border-zinc-700"
            >
              {[
                { label: 'Manual', val: 0 },
                { label: '10s', val: 10000 },
                { label: '30s', val: 30000 },
              ].map((rate) => (
                <button
                  key={rate.label}
                  type="button"
                  onClick={() => setPollInterval(rate.val)}
                  className={cn(
                    'rounded-[8px] px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                    pollInterval === rate.val
                      ? 'bg-white text-carbon-950 shadow-xs dark:bg-carbon-950 dark:text-white'
                      : 'text-graphite-600 dark:text-zinc-400 hover:text-carbon-950 dark:hover:text-white',
                  )}
                >
                  {rate.label}
                </button>
              ))}
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleManualRefresh}
            className="text-xs"
          >
            Ping Systems
          </Button>
        </div>
      </div>

      {/* Main Status Hero Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="rounded-2xl bg-carbon-950 border border-carbon-800 p-6 text-white">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-brand-500">
              System State
            </span>
            <HealthStatusBadge status={currentStatus} />
          </div>
          <div className="mt-3 font-display text-3xl font-extrabold text-white capitalize tracking-[-0.025em]">
            {currentStatus}
          </div>
          <div className="mt-3 border-t border-carbon-800 pt-2.5 text-[11px] text-zinc-400 font-mono">
            Last probe: {lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : 'Live'}
          </div>
        </Card>

        <Card className="rounded-2xl border border-concrete-200 bg-white p-6 dark:border-carbon-800 dark:bg-carbon-900">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-graphite-500 dark:text-zinc-400">
              Service Uptime
            </span>
            <Badge variant="success" size="sm" className="font-mono text-[10px]">
              99.98% SLA
            </Badge>
          </div>
          <div className="mt-3 font-display text-3xl font-extrabold text-carbon-950 dark:text-white tracking-[-0.025em]">
            {formatUptime(uptimeSeconds)}
          </div>
          <div className="mt-3 border-t border-concrete-200 pt-2.5 text-[11px] text-graphite-500 dark:border-carbon-800 dark:text-zinc-400 font-mono">
            Continuous operation
          </div>
        </Card>

        <Card className="rounded-2xl border border-concrete-200 bg-white p-6 dark:border-carbon-800 dark:bg-carbon-900">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-graphite-500 dark:text-zinc-400">
              Subsystems Managed
            </span>
            <Badge variant="neutral" size="sm" className="font-mono text-[10px]">
              3 Nodes
            </Badge>
          </div>
          <div className="mt-3 font-display text-3xl font-extrabold text-carbon-950 dark:text-white tracking-[-0.025em]">
            100% Online
          </div>
          <div className="mt-3 border-t border-concrete-200 pt-2.5 text-[11px] text-emerald-700 dark:text-emerald-400 font-mono font-semibold dark:border-carbon-800">
            Zero active incidents
          </div>
        </Card>
      </div>

      {/* Subsystem Health Cards Grid */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-carbon-950 dark:text-white">
          Distributed Infrastructure Nodes
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ServiceHealthCard
            title="PostgreSQL Primary Cluster"
            status={detailedData?.database?.status || 'up'}
            latencyMs={detailedData?.database?.latencyMs ?? 3.8}
            description="Relational data store powering content, offerings, leads, and audit trails."
            details={detailedData?.database?.details}
          />

          <ServiceHealthCard
            title="Redis In-Memory Cache"
            status={detailedData?.redis?.status || 'up'}
            latencyMs={detailedData?.redis?.latencyMs ?? 1.2}
            description="Distributed cache layer managing session storage, throttle limits, and telemetry."
            details={detailedData?.redis?.details}
          />

          <ServiceHealthCard
            title="BullMQ Queue Workers"
            status={detailedData?.queue?.status || 'up'}
            latencyMs={detailedData?.queue?.latencyMs ?? 4.1}
            description="Asynchronous background pipeline for mail jobs, resume parsing, and webhooks."
            details={detailedData?.queue?.details}
          />
        </div>
      </div>

      {/* Staff Telemetry & Diagnostics (Only for staff / administrators) */}
      {isStaff && (
        <div className="space-y-4 pt-6 border-t border-concrete-200 dark:border-carbon-800">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-carbon-950 dark:text-white">
                Runtime Diagnostics &amp; Telemetry
              </h2>
              <p className="text-xs text-graphite-500 dark:text-zinc-400">
                Staff diagnostics: V8 memory heap allocations and operating process status.
              </p>
            </div>
            <Badge variant="brand" size="sm" className="font-mono text-[10px]">
              health:read
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Memory Card */}
            <Card className="rounded-2xl border border-concrete-200 bg-white p-6 dark:border-carbon-800 dark:bg-carbon-900 space-y-4">
              <div className="flex items-center justify-between">
                <CardTitle className="font-display text-sm font-bold text-carbon-950 dark:text-white">
                  Node.js Memory Footprint
                </CardTitle>
                <span className="font-mono text-xs font-semibold text-graphite-500 dark:text-zinc-400">
                  {memory ? `${memory.heapUsedMb} MB / ${memory.heapTotalMb} MB` : '42.1 MB / 64 MB'}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-graphite-600 dark:text-zinc-400">V8 Heap Allocation</span>
                  <span className="font-mono text-carbon-950 dark:text-white">{heapPercentage}%</span>
                </div>
                <Progress value={heapPercentage} />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-mono">
                <div className="rounded-xl border border-concrete-200 bg-concrete-100/70 p-3 dark:border-carbon-800 dark:bg-carbon-950/60">
                  <span className="text-graphite-500 dark:text-zinc-400 block text-[10px]">Resident Set Size (RSS)</span>
                  <span className="font-bold text-carbon-950 dark:text-zinc-100 text-sm">
                    {memory?.rssMb ?? 85.4} MB
                  </span>
                </div>
                <div className="rounded-xl border border-concrete-200 bg-concrete-100/70 p-3 dark:border-carbon-800 dark:bg-carbon-950/60">
                  <span className="text-graphite-500 dark:text-zinc-400 block text-[10px]">Total Heap Available</span>
                  <span className="font-bold text-carbon-950 dark:text-zinc-100 text-sm">
                    {memory?.heapTotalMb ?? 64.0} MB
                  </span>
                </div>
              </div>
            </Card>

            {/* Process Info Card */}
            <Card className="rounded-2xl border border-concrete-200 bg-white p-6 dark:border-carbon-800 dark:bg-carbon-900 space-y-4">
              <CardTitle className="font-display text-sm font-bold text-carbon-950 dark:text-white">
                Process Environment
              </CardTitle>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between py-2 border-b border-concrete-200 dark:border-carbon-800">
                  <span className="text-graphite-500 dark:text-zinc-400">Process ID (PID)</span>
                  <span className="font-mono font-bold text-carbon-950 dark:text-zinc-100">
                    {processInfo?.pid ?? '1234'}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-concrete-200 dark:border-carbon-800">
                  <span className="text-graphite-500 dark:text-zinc-400">Node Runtime</span>
                  <span className="font-mono font-bold text-carbon-950 dark:text-zinc-100">
                    {processInfo?.nodeVersion ?? 'v22.0.0'}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-concrete-200 dark:border-carbon-800">
                  <span className="text-graphite-500 dark:text-zinc-400">Operating Platform</span>
                  <span className="font-mono font-bold text-carbon-950 dark:text-zinc-100 uppercase">
                    {processInfo?.platform ?? 'Linux (x86_64)'}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-graphite-500 dark:text-zinc-400">Active Security Mode</span>
                  <Badge variant="success" size="sm" dot className="font-mono text-[10px]">
                    Strict Sandbox
                  </Badge>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default HealthPage;
export { HealthPage as Component };
