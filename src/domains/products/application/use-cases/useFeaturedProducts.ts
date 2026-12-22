import { withFallback } from '@/core/cache/fallback.utils';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { useQuery } from '@tanstack/react-query';
import { filterFallbackProducts } from '../../domain/products.fallback';
import { productsApi } from '../../infrastructure/products.api';
import { productsMapper } from '../../infrastructure/products.mapper';
import type { ProductEntity } from '../../domain/entities/product.entity';

export function useFeaturedProducts() {
  const fallback = filterFallbackProducts({ isFeatured: true }).products;

  return useQuery<ProductEntity[]>({
    queryKey: queryKeys.products.featured(),
    queryFn: async ({ signal }) =>
      withFallback(
        async () => {
          const dtos = await productsApi.listPublic({ isFeatured: true }, signal);
          return productsMapper.toEntityList(dtos);
        },
        fallback,
        signal,
      ),
    placeholderData: fallback,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
