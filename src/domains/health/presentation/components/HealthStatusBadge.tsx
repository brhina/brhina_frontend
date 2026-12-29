import { HealthStatus } from '../../domain/enums/health-status.enum';
import { Badge } from '@/shared/ui/badge';

export interface HealthStatusBadgeProps {
  status?: string;
  className?: string;
}

export function HealthStatusBadge({ status, className = '' }: HealthStatusBadgeProps) {
  const norm = (status || '').toLowerCase();

  let label = 'CHECKING';
  let variant: 'success' | 'warning' | 'danger' | 'neutral' = 'neutral';

  if (norm === HealthStatus.HEALTHY || norm === 'up' || norm === 'healthy' || norm === 'ok') {
    label = 'OPERATIONAL';
    variant = 'success';
  } else if (norm === HealthStatus.DEGRADED || norm === 'degraded') {
    label = 'DEGRADED';
    variant = 'warning';
  } else if (norm === HealthStatus.UNHEALTHY || norm === 'down' || norm === 'unhealthy') {
    label = 'OFFLINE';
    variant = 'danger';
  }

  return (
    <Badge
      variant={variant}
      size="sm"
      dot
      className={`font-mono text-[10px] font-bold tracking-wider uppercase ${className}`}
    >
      {label}
    </Badge>
  );
}
