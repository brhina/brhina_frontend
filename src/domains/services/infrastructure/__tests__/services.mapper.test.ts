import { describe, it, expect } from 'vitest';
import { servicesMapper } from '../services.mapper';
import { ServiceCategory } from '../../domain/enums/service-category.enum';
import { PricingModel } from '../../domain/enums/pricing-model.enum';
import { ServiceItemStatus } from '../../domain/enums/service-status.enum';
import type { ServiceItemResponseDto } from '../services.dto';

describe('servicesMapper', () => {
  it('maps ServiceItemResponseDto to ServiceEntity', () => {
    const dto: ServiceItemResponseDto = {
      id: 'srv-1',
      name: 'Cloud Infrastructure & DevOps',
      slug: 'cloud-infrastructure-devops',
      tagline: 'Automated CI/CD pipelines and multi-cloud resilience',
      description: 'Full architectural deployment on AWS and GCP',
      shortDescription: 'Enterprise cloud DevOps engineering',
      category: ServiceCategory.CLOUD,
      features: ['Terraform IaC', 'Kubernetes Helm Deployments'],
      deliverables: ['Production Cluster', 'Monitoring Grafana Suite'],
      technologies: ['Kubernetes', 'AWS', 'Terraform'],
      startingPrice: 7500,
      pricingModel: PricingModel.FIXED,
      estimatedTimeline: '4-6 weeks',
      order: 1,
      isFeatured: true,
      status: ServiceItemStatus.ACTIVE,
    };

    const entity = servicesMapper.toEntity(dto);
    expect(entity.id).toBe('srv-1');
    expect(entity.name).toBe('Cloud Infrastructure & DevOps');
    expect(entity.category).toBe(ServiceCategory.CLOUD);
    expect(entity.features).toHaveLength(2);
    expect(entity.startingPrice).toBe(7500);
    expect(entity.pricingModel).toBe(PricingModel.FIXED);
    expect(entity.status).toBe(ServiceItemStatus.ACTIVE);
  });

  it('rejects malformed responses instead of inventing an empty service or list', () => {
    expect(() => servicesMapper.toEntity(null as any)).toThrow();
    expect(() => servicesMapper.toEntity({ data: {} } as any)).toThrow();
    expect(() => servicesMapper.toPaginated({ data: null } as any)).toThrow();
    expect(servicesMapper.toPaginated([]).services).toEqual([]);
  });

  it('only sends edited values and keeps intentional clears, zero and false in the JSON payload', () => {
    const initial = servicesMapper.toEntity({
      id: 'id', name: 'Advice', slug: 'advice', tagline: 'Talk', description: 'Review',
      shortDescription: 'Review', status: 'active', category: 'consulting',
      startingPrice: 100, pricingModel: 'fixed', isFeatured: true, estimatedTimeline: '5 days',
      features: ['Review'], coverImage: '/old.jpg',
    });
    const values = { ...initial, features: [...initial.features] };
    expect(servicesMapper.toUpdate(initial, values)).toEqual({});
    const patch = servicesMapper.toUpdate(initial, {
      ...values, startingPrice: 0, estimatedTimeline: undefined, coverImage: undefined,
      isFeatured: false, pricingModel: 'hourly', features: [],
    });
    expect(JSON.parse(JSON.stringify(patch))).toEqual({
      startingPrice: 0, estimatedTimeline: null, coverImage: null, isFeatured: false,
      pricingModel: 'hourly', features: [],
    });
    expect(servicesMapper.toUpdate(initial, { ...values, startingPrice: undefined }))
      .toEqual({ startingPrice: null });
  });
});
