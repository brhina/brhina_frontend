import { queryKeys } from '@/core/cache/query-keys.factory';
import { syncCatalogChange } from '@/core/cache/sync-catalog-change';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '../../infrastructure/products.api';
import { toast } from '@/shared/ui/toast/toast.store';

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation<{ success?: boolean }, Error, string>({
    mutationFn: async (id: string) => {
      return productsApi.delete(id);
    },
    onSuccess: async (_, id) => {
      await syncCatalogChange(queryClient, queryKeys.products, id);
      toast.success('Product deleted successfully', 'Product Removed');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete product', 'Error');
    },
  });
}
