import type { ServiceEntity } from './entities/service.entity';

export function serviceOptionsFor(services: ServiceEntity[] = []) {
  return services
    .filter((service) => service.status === 'active')
    .map((service) => ({
      id: service.slug,
      label: service.name,
      training: service.category === 'training',
      description: service.shortDescription || service.tagline,
    }));
}

export type ServiceOption = ReturnType<typeof serviceOptionsFor>[number];
