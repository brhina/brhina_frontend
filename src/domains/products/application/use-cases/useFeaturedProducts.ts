import { queryKeys } from '@/core/cache/query-keys.factory';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '../../infrastructure/products.api';
import { productsMapper } from '../../infrastructure/products.mapper';
import type { ProductEntity } from '../../domain/entities/product.entity';

export function useFeaturedProducts() {
  return useQuery<ProductEntity[]>({
    queryKey: queryKeys.products.featured(),
    queryFn: async ({ signal }) => {
      const dtos = await productsApi.listPublic({ isFeatured: true }, signal);
      return productsMapper.toEntityList(dtos);
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
