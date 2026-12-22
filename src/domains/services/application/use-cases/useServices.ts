import { withFallback } from '@/core/cache/fallback.utils';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { useQuery } from '@tanstack/react-query';
import { filterFallbackServices } from '../../domain/services.fallback';
import { servicesApi } from '../../infrastructure/services.api';
import { servicesMapper } from '../../infrastructure/services.mapper';
import type { FilterServicesDto } from '../../infrastructure/services.dto';
import type { ServiceEntity } from '../../domain/entities/service.entity';

export interface UseServicesOptions extends FilterServicesDto {
  isAdminView?: boolean;
  useFallback?: boolean;
  staleTime?: number;
  refetchOnWindowFocus?: boolean;
  refetchInterval?: number;
  refetchOnMount?: boolean | 'always';
  enabled?: boolean;
}

export interface UseServicesResult {
  services: ServiceEntity[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function useServices({
  isAdminView = false,
  useFallback = !isAdminView,
  staleTime,
  refetchOnWindowFocus,
  refetchInterval,
  refetchOnMount,
  enabled = true,
  ...filter
}: UseServicesOptions = {}) {
  const fallbackResult = useFallback ? filterFallbackServices(filter) : undefined;

  return useQuery<UseServicesResult>({
    queryKey: queryKeys.services.list(filter, isAdminView),
    queryFn: async ({ signal }) => {
      if (isAdminView) {
        const response = await servicesApi.listAdmin(filter, signal);
        return servicesMapper.toPaginated(response);
      }
      const fetchPublic = async () => {
        const response = await servicesApi.listPublic(filter, signal);
        return servicesMapper.toPaginated(response);
      };
      return useFallback
        ? withFallback(fetchPublic, fallbackResult, signal)
        : fetchPublic();
    },
    ...(fallbackResult !== undefined ? { placeholderData: fallbackResult } : {}),
    enabled,
    staleTime: staleTime ?? 0,
    refetchOnWindowFocus: refetchOnWindowFocus ?? true,
    ...(refetchInterval !== undefined ? { refetchInterval } : {}),
    ...(refetchOnMount !== undefined ? { refetchOnMount } : {}),
  });
}
