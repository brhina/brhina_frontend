import React from 'react';
import { Badge, type BadgeVariant } from '@/shared/ui/badge';
import type { JobPostingStatus } from '../../domain/enums/job-posting.enums';

interface JobStatusBadgeProps {
  status: JobPostingStatus;
  className?: string;
}

const statusConfig: Record<JobPostingStatus, { label: string; variant: BadgeVariant }> = {
  open: { label: 'Open', variant: 'success' },
  draft: { label: 'Draft', variant: 'neutral' },
  paused: { label: 'Paused', variant: 'warning' },
  closed: { label: 'Closed', variant: 'danger' },
};

export const JobStatusBadge: React.FC<JobStatusBadgeProps> = ({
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
