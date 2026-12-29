import { Badge, type BadgeVariant } from '@/shared/ui/badge';

export interface AuditActionBadgeProps {
  action: string;
  className?: string;
}

function getAuditVariant(action: string): BadgeVariant {
  const norm = action.toLowerCase();
  if (norm.includes('delete') || norm.includes('remove') || norm.includes('revoke') || norm.includes('suspend')) {
    return 'danger';
  }
  if (norm.includes('create') || norm.includes('register') || norm.includes('approve')) {
    return 'success';
  }
  if (norm.includes('update') || norm.includes('edit') || norm.includes('publish') || norm.includes('patch')) {
    return 'info';
  }
  if (norm.includes('login') || norm.includes('auth') || norm.includes('reset')) {
    return 'brand';
  }
  return 'neutral';
}

export function AuditActionBadge({ action, className = '' }: AuditActionBadgeProps) {
  return (
    <Badge
      variant={getAuditVariant(action)}
      size="sm"
      className={`font-mono text-[10px] uppercase font-bold tracking-wider ${className}`}
    >
      {action}
    </Badge>
  );
}
