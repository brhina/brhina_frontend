import { Badge, type BadgeVariant } from '@/shared/ui/badge';
import { LeadStatus } from '../../domain/enums/lead-status.enum';

interface LeadStatusBadgeProps {
  status: LeadStatus | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LeadStatusBadge({ status, size = 'sm', className }: LeadStatusBadgeProps) {
  let label = status;
  let variant: BadgeVariant = 'neutral';
  switch (status) {
    case LeadStatus.NEW:
    case 'new':
      label = 'New';
      variant = 'info';
      break;
    case LeadStatus.CONTACTED:
    case 'contacted':
      label = 'Contacted';
      variant = 'brand';
      break;
    case LeadStatus.QUALIFIED:
    case 'qualified':
      label = 'Qualified';
      variant = 'warning';
      break;
    case LeadStatus.CONVERTED:
    case 'converted':
      label = 'Converted';
      variant = 'success';
      break;
    case LeadStatus.DISQUALIFIED:
    case 'disqualified':
      label = 'Disqualified';
      variant = 'neutral';
      break;
    default:
      label = status;
      variant = 'neutral';
      break;
  }

  return (
    <Badge variant={variant} size={size} dot className={`font-mono text-[10px] font-bold uppercase tracking-wider ${className ?? ''}`}>
      {label}
    </Badge>
  );
}
