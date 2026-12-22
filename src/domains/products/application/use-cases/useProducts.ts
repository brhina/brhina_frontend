import { withFallback } from '@/core/cache/fallback.utils';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { useQuery } from '@tanstack/react-query';
import { filterFallbackProducts } from '../../domain/products.fallback';
import { productsApi } from '../../infrastructure/products.api';
import { productsMapper } from '../../infrastructure/products.mapper';
import type { FilterProductsDto } from '../../infrastructure/products.dto';
import type { ProductEntity } from '../../domain/entities/product.entity';

export interface UseProductsOptions extends FilterProductsDto {
  isAdminView?: boolean;
  useFallback?: boolean;
  staleTime?: number;
  refetchOnWindowFocus?: boolean;
  refetchInterval?: number;
  refetchOnMount?: boolean | 'always';
  enabled?: boolean;
}

export interface UseProductsResult {
  products: ProductEntity[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function useProducts({
  isAdminView = false,
  useFallback = !isAdminView,
  staleTime,
  refetchOnWindowFocus,
  refetchInterval,
  refetchOnMount,
  enabled = true,
  ...filter
}: UseProductsOptions = {}) {
  const fallbackResult = useFallback ? filterFallbackProducts(filter) : undefined;

  return useQuery<UseProductsResult>({
    queryKey: queryKeys.products.list(filter, isAdminView),
    queryFn: async ({ signal }) => {
      if (isAdminView) {
        const response = await productsApi.listAdmin(filter, signal);
        return productsMapper.toPaginated(response);
      }
      const fetchPublic = async () => {
        const response = await productsApi.listPublic(filter, signal);
        return productsMapper.toPaginated(response);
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
