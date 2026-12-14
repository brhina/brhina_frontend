import { queryKeys } from '@/core/cache/query-keys.factory';
import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '../../infrastructure/services.api';
import { servicesMapper } from '../../infrastructure/services.mapper';
import type { ServiceEntity } from '../../domain/entities/service.entity';

export function useService(slugOrId?: string, isId = false) {
  return useQuery<ServiceEntity>({
    queryKey: isId ? queryKeys.services.byId(slugOrId ?? '') : queryKeys.services.detail(slugOrId ?? ''),
    queryFn: async ({ signal }) => {
      if (!slugOrId) throw new Error('Missing service identifier');
      const dto = isId
        ? await servicesApi.getAdminById(slugOrId, signal)
        : await servicesApi.getBySlug(slugOrId, signal);
      return servicesMapper.toEntity(dto);
    },
    enabled: Boolean(slugOrId),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
  });
}
