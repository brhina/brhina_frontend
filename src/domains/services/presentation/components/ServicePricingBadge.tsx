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
  let text = pricingModel === 'custom' ? 'Custom quote' : 'Ask for a quote';
  if (startingPrice != null) {
    text = `From $${startingPrice.toLocaleString('en-US')}`;
    if (pricingModel === 'hourly') text += ' per hour';
    else if (pricingModel === 'retainer') text += ' per month';
  }

  return (
    <Badge variant="neutral" size="sm" className={`font-mono ${className ?? ''}`}>
      {text}
    </Badge>
  );
}

export default ServicePricingBadge;
