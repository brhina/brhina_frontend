import type { PricingModel } from '../../domain/enums/pricing-model.enum';
import { Badge } from '@/shared/ui/badge';

export interface ServicePricingBadgeProps {
  startingPrice?: number;
  pricingModel?: PricingModel | string;
  className?: string;
}

export function ServicePricingBadge({
  startingPrice,
  pricingModel,
  className,
}: ServicePricingBadgeProps) {
  if (!startingPrice && !pricingModel) return null;

  let text = '';
  if (startingPrice) {
    text = `From $${startingPrice.toLocaleString()}`;
    if (pricingModel === 'hourly') text += ' per hour';
    else if (pricingModel === 'retainer') text += ' per month';
  } else if (pricingModel) {
    text = pricingModel === 'custom' ? 'Custom quote' : `${pricingModel} pricing`;
  }

  return (
    <Badge variant="brand" size="sm" className={className}>
      {text}
    </Badge>
  );
}

export default ServicePricingBadge;
