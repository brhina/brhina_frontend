import { queryKeys } from '@/core/cache/query-keys.factory';
import { syncCatalogChange } from '@/core/cache/sync-catalog-change';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { servicesApi } from '../../infrastructure/services.api';
import { servicesMapper } from '../../infrastructure/services.mapper';
import type { CreateServiceDto } from '../../infrastructure/services.dto';
import type { ServiceEntity } from '../../domain/entities/service.entity';
import { toast } from '@/shared/ui/toast/toast.store';

export function useCreateService() {
  const queryClient = useQueryClient();

  return useMutation<ServiceEntity, Error, CreateServiceDto>({
    mutationFn: async (dto) => {
      const response = await servicesApi.create(dto);
      return servicesMapper.toEntity(response);
    },
    onSuccess: async (data) => {
      await syncCatalogChange(queryClient, queryKeys.services, data.id, data, data.status === 'active');
      toast.success(`Service "${data.name}" created successfully!`, 'Service Created');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to create service', 'Error');
    },
  });
}
