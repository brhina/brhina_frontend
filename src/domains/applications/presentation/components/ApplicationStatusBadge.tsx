import React from 'react';
import { Badge, type BadgeVariant } from '@/shared/ui/badge';
import type { ApplicationStatus } from '../../domain/enums/application-status.enum';

interface ApplicationStatusBadgeProps {
  status: ApplicationStatus;
  className?: string;
}

const statusConfig: Record<ApplicationStatus, { label: string; variant: BadgeVariant }> = {
  applied: { label: 'Applied', variant: 'info' },
  screening: { label: 'Screening', variant: 'brand' },
  interview: { label: 'Interview', variant: 'warning' },
  offer: { label: 'Offer', variant: 'success' },
  hired: { label: 'Hired', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
  withdrawn: { label: 'Withdrawn', variant: 'neutral' },
};

export const ApplicationStatusBadge: React.FC<ApplicationStatusBadgeProps> = ({
  status,
  className,
}) => {
  const config = statusConfig[status] ?? { label: status, variant: 'neutral' };

  return (
    <Badge
      variant={config.variant}
      size="sm"
      dot
      className={`font-mono text-[10px] font-bold uppercase tracking-wider ${className ?? ''}`}
    >
      {config.label}
    </Badge>
  );
};
