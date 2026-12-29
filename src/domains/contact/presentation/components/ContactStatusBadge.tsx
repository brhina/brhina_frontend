import { Badge, type BadgeVariant } from '@/shared/ui/badge';
import { ContactStatus } from '../../domain/enums/contact-status.enum';

interface ContactStatusBadgeProps {
  status: ContactStatus | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ContactStatusBadge({
  status,
  size = 'sm',
  className,
}: ContactStatusBadgeProps) {
  let label = status;
  let variant: BadgeVariant = 'neutral';
  switch (status) {
    case ContactStatus.PENDING:
    case 'pending':
      label = 'Pending';
      variant = 'warning';
      break;
    case ContactStatus.READ:
    case 'read':
      label = 'Read';
      variant = 'info';
      break;
    case ContactStatus.REPLIED:
    case 'replied':
      label = 'Replied';
      variant = 'success';
      break;
    case ContactStatus.ARCHIVED:
    case 'archived':
      label = 'Archived';
      variant = 'neutral';
      break;
    default:
      label = status;
      variant = 'neutral';
  }

  return (
    <Badge
      variant={variant}
      size={size}
      dot
      className={`font-mono text-[10px] font-bold uppercase tracking-wider ${className ?? ''}`}
    >
      {label}
    </Badge>
  );
}
