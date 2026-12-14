import { queryKeys } from '@/core/cache/query-keys.factory';
import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '../../infrastructure/services.api';
import { servicesMapper } from '../../infrastructure/services.mapper';
import type { FilterServicesDto } from '../../infrastructure/services.dto';
import type { ServiceEntity } from '../../domain/entities/service.entity';

export interface UseServicesOptions extends FilterServicesDto {
  isAdminView?: boolean;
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
  staleTime,
  refetchOnWindowFocus,
  refetchInterval,
  refetchOnMount,
  enabled = true,
  ...filter
}: UseServicesOptions = {}) {
  return useQuery<UseServicesResult>({
    queryKey: queryKeys.services.list(filter, isAdminView),
    queryFn: async ({ signal }) => {
      if (isAdminView) {
        const response = await servicesApi.listAdmin(filter, signal);
        return servicesMapper.toPaginated(response);
      }
      const response = await servicesApi.listPublic(filter, signal);
      return servicesMapper.toPaginated(response);
    },
    enabled,
    staleTime: staleTime ?? 0,
    refetchOnWindowFocus: refetchOnWindowFocus ?? true,
    ...(refetchInterval !== undefined ? { refetchInterval } : {}),
    ...(refetchOnMount !== undefined ? { refetchOnMount } : {}),
  });
}
