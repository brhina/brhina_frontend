import { withFallback } from '@/core/cache/fallback.utils';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { useQuery } from '@tanstack/react-query';
import { findFallbackProductBySlug } from '../../domain/products.fallback';
import { productsApi } from '../../infrastructure/products.api';
import { productsMapper } from '../../infrastructure/products.mapper';
import type { ProductEntity } from '../../domain/entities/product.entity';

export function useProduct(slugOrId?: string, isId = false) {
  const fallback = !isId ? findFallbackProductBySlug(slugOrId) : undefined;

  return useQuery<ProductEntity>({
    queryKey: isId ? queryKeys.products.byId(slugOrId ?? '') : queryKeys.products.detail(slugOrId ?? ''),
    queryFn: async ({ signal }) => {
      if (!slugOrId) throw new Error('Missing product identifier');
      if (isId) {
        const dto = await productsApi.getAdminById(slugOrId, signal);
        return productsMapper.toEntity(dto);
      }
      return withFallback(
        async () => {
          const dto = await productsApi.getBySlug(slugOrId, signal);
          return productsMapper.toEntity(dto);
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
