import { serviceCategoryLabels, type ServiceCategory } from '../../domain/enums/service-category.enum';
import { Badge } from '@/shared/ui/badge';

export interface ServiceCategoryBadgeProps {
  category: ServiceCategory | string;
  className?: string;
}

export function ServiceCategoryBadge({ category, className }: ServiceCategoryBadgeProps) {
  const label = serviceCategoryLabels[category as ServiceCategory] || category.replaceAll('-', ' ');
  return (
    <Badge variant="brand" size="sm" className={className}>
      {label}
    </Badge>
  );
}

export default ServiceCategoryBadge;
