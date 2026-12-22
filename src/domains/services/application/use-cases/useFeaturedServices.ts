import { withFallback } from '@/core/cache/fallback.utils';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { useQuery } from '@tanstack/react-query';
import { filterFallbackServices } from '../../domain/services.fallback';
import { servicesApi } from '../../infrastructure/services.api';
import { servicesMapper } from '../../infrastructure/services.mapper';
import type { ServiceEntity } from '../../domain/entities/service.entity';

export function useFeaturedServices() {
  const fallback = filterFallbackServices({ isFeatured: true }).services;

  return useQuery<ServiceEntity[]>({
    queryKey: queryKeys.services.featured(),
    queryFn: async ({ signal }) =>
      withFallback(
        async () => {
          const dtos = await servicesApi.listPublic({ isFeatured: true }, signal);
          return servicesMapper.toEntityList(dtos);
        },
        fallback,
        signal,
      ),
    placeholderData: fallback,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
