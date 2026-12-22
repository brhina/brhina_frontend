import { withFallback } from '@/core/cache/fallback.utils';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { useQuery } from '@tanstack/react-query';
import { findFallbackServiceBySlug } from '../../domain/services.fallback';
import { servicesApi } from '../../infrastructure/services.api';
import { servicesMapper } from '../../infrastructure/services.mapper';
import type { ServiceEntity } from '../../domain/entities/service.entity';

export function useService(slugOrId?: string, isId = false) {
  const fallback = !isId ? findFallbackServiceBySlug(slugOrId) : undefined;

  return useQuery<ServiceEntity>({
    queryKey: isId ? queryKeys.services.byId(slugOrId ?? '') : queryKeys.services.detail(slugOrId ?? ''),
    queryFn: async ({ signal }) => {
      if (!slugOrId) throw new Error('Missing service identifier');
      if (isId) {
        const dto = await servicesApi.getAdminById(slugOrId, signal);
        return servicesMapper.toEntity(dto);
      }
      return withFallback(
        async () => {
          const dto = await servicesApi.getBySlug(slugOrId, signal);
          return servicesMapper.toEntity(dto);
        },
        fallback,
        signal,
      );
    },
    ...(fallback !== undefined ? { placeholderData: fallback } : {}),
    enabled: Boolean(slugOrId),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
  });
}
