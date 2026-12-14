import { changedFields } from '@/shared/utils/changed-fields';
import { clearableServiceFields } from './services.dto';
import type { ServiceEntity } from '../domain/entities/service.entity';
import type {
  CreateServiceDto,
  ServiceItemResponseDto,
  PaginatedServicesResponseDto,
  UpdateServiceDto,
} from './services.dto';

export const servicesMapper = {
  toUpdate(initial: ServiceEntity, values: CreateServiceDto): UpdateServiceDto {
    return changedFields(initial, values, clearableServiceFields);
  },

  toEntity(dto: ServiceItemResponseDto | { data: ServiceItemResponseDto }): ServiceEntity {
    const raw = dto && 'data' in dto ? dto.data : dto;
    if (!raw?.id || !raw.name || !raw.slug || !raw.category || !raw.status ||
        (raw.startingPrice != null && !Number.isFinite(raw.startingPrice))) {
      throw new Error('The server returned incomplete service details. Please reload and try again.');
    }

    return {
      ...raw,
      status: raw.status,
      coverImage: raw.coverImage ?? undefined,
      features: Array.isArray(raw.features) ? raw.features : [],
      deliverables: Array.isArray(raw.deliverables) ? raw.deliverables : [],
      technologies: Array.isArray(raw.technologies) ? raw.technologies : [],
      startingPrice: raw.startingPrice ?? undefined,
      pricingModel: raw.pricingModel ?? undefined,
      estimatedTimeline: raw.estimatedTimeline ?? undefined,
      order: raw.order ?? 0,
      isFeatured: Boolean(raw.isFeatured),
    };
  },

  toEntityList(items: (ServiceItemResponseDto | ServiceEntity)[]): ServiceEntity[] {
    if (!Array.isArray(items)) throw new Error('The server returned an invalid service list.');
    return items.map((item) => this.toEntity(item));
  },

  toPaginated(dto: PaginatedServicesResponseDto | ServiceItemResponseDto[]): {
    services: ServiceEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } {
    if (Array.isArray(dto)) {
      const services = this.toEntityList(dto);
      return {
        services,
        total: services.length,
        page: 1,
        limit: services.length || 20,
        totalPages: 1,
      };
    }

    const data = this.toEntityList(dto?.data);
    return {
      services: data,
      total: dto?.meta?.pagination?.total ?? data.length,
      page: dto?.meta?.pagination?.page ?? 1,
      limit: dto?.meta?.pagination?.limit ?? 20,
      totalPages: dto?.meta?.pagination?.totalPages ?? 1,
    };
  },
};
