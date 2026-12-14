import { queryKeys } from '@/core/cache/query-keys.factory';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '../../infrastructure/products.api';
import { productsMapper } from '../../infrastructure/products.mapper';
import type { ProductEntity } from '../../domain/entities/product.entity';

export function useProduct(slugOrId?: string, isId = false) {
  return useQuery<ProductEntity>({
    queryKey: isId ? queryKeys.products.byId(slugOrId ?? '') : queryKeys.products.detail(slugOrId ?? ''),
    queryFn: async ({ signal }) => {
      if (!slugOrId) throw new Error('Missing product identifier');
      const dto = isId
        ? await productsApi.getAdminById(slugOrId, signal)
        : await productsApi.getBySlug(slugOrId, signal);
      return productsMapper.toEntity(dto);
    },
    enabled: Boolean(slugOrId),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
  });
}
