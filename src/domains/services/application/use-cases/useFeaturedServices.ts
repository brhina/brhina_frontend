import { queryKeys } from '@/core/cache/query-keys.factory';
import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '../../infrastructure/services.api';
import { servicesMapper } from '../../infrastructure/services.mapper';
import type { ServiceEntity } from '../../domain/entities/service.entity';

export function useFeaturedServices() {
  return useQuery<ServiceEntity[]>({
    queryKey: queryKeys.services.featured(),
    queryFn: async ({ signal }) => {
      const dtos = await servicesApi.listPublic({ isFeatured: true }, signal);
      return servicesMapper.toEntityList(dtos);
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
