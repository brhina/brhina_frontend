import { queryKeys } from '@/core/cache/query-keys.factory';
import { syncCatalogChange } from '@/core/cache/sync-catalog-change';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { servicesApi } from '../../infrastructure/services.api';
import { toast } from '@/shared/ui/toast/toast.store';

export function useDeleteService() {
  const queryClient = useQueryClient();

  return useMutation<{ success?: boolean }, Error, string>({
    mutationFn: async (id: string) => {
      return servicesApi.delete(id);
    },
    onSuccess: async (_, id) => {
      await syncCatalogChange(queryClient, queryKeys.services, id);
      toast.success('Service deleted successfully', 'Service Removed');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete service', 'Error');
    },
  });
}
