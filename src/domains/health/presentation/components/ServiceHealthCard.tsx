import { HealthStatusBadge } from './HealthStatusBadge';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/utils/cn';

export interface ServiceHealthCardProps {
  title: string;
  status: 'up' | 'down' | 'healthy' | 'degraded' | 'unhealthy';
  latencyMs?: number;
  description?: string;
  details?: Record<string, unknown>;
  className?: string;
}

export function ServiceHealthCard({
  title,
  status,
  latencyMs,
  description,
  details,
  className = '',
}: ServiceHealthCardProps) {
  const isHealthy = status === 'up' || status === 'healthy';

  return (
    <Card
      className={cn(
        'rounded-2xl border bg-white p-6 transition-all dark:bg-carbon-900',
        isHealthy
          ? 'border-concrete-200 dark:border-carbon-800'
          : 'border-red-300 dark:border-red-900/60 ring-1 ring-red-500/20',
        className,
      )}
    >
      <div className="flex items-center justify-between pb-3 border-b border-concrete-200 dark:border-carbon-800">
        <h3 className="font-display font-bold text-sm text-carbon-950 dark:text-white">
          {title}
        </h3>
        <HealthStatusBadge status={status} />
      </div>

      <div className="mt-3 space-y-2.5 text-xs">
        {description && (
          <p className="text-graphite-500 dark:text-zinc-400 leading-relaxed">
            {description}
          </p>
        )}

        {latencyMs !== undefined && (
          <div className="flex items-center justify-between font-mono">
            <span className="text-graphite-500 dark:text-zinc-400">Response Latency:</span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              {latencyMs.toFixed(1)} ms
            </span>
          </div>
        )}

        {details && Object.keys(details).length > 0 && (
          <div className="mt-3 rounded-xl border border-concrete-200 bg-concrete-100/70 p-3 font-mono text-[11px] text-graphite-600 dark:border-carbon-800 dark:bg-carbon-950/60 dark:text-zinc-300 space-y-1">
            {Object.entries(details).map(([key, val]) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-graphite-500 dark:text-zinc-500 capitalize">{key}:</span>
                <span className="truncate max-w-[140px] font-semibold text-carbon-950 dark:text-zinc-200">{String(val)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
