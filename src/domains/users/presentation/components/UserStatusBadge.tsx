import { Badge, type BadgeVariant } from '@/shared/ui/badge';
import { UserStatus } from '../../domain/enums/user-status.enum';

export interface UserStatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function UserStatusBadge({
  status,
  size = 'sm',
  className = '',
}: UserStatusBadgeProps) {
  let label = status;
  let variant: BadgeVariant = 'neutral';

  switch (status.toLowerCase()) {
    case UserStatus.ACTIVE:
      label = 'Active';
      variant = 'success';
      break;
    case UserStatus.INACTIVE:
      label = 'Inactive';
      variant = 'neutral';
      break;
    case UserStatus.SUSPENDED:
      label = 'Suspended';
      variant = 'danger';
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
      className={`font-mono text-[10px] font-bold uppercase tracking-wider ${className}`}
    >
      {label}
    </Badge>
  );
}

export default UserStatusBadge;
