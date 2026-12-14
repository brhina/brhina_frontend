import { changedFields } from '@/shared/utils/changed-fields';
import { clearableProductFields } from './products.dto';
import type { ProductEntity } from '../domain/entities/product.entity';
import type {
  CreateProductDto,
  UpdateProductDto,
  ProductResponseDto,
  PaginatedProductsResponseDto,
} from './products.dto';

export const productsMapper = {
  toUpdate(initial: ProductEntity, values: CreateProductDto): UpdateProductDto {
    return changedFields(initial, values, clearableProductFields);
  },

  toEntity(dto: ProductResponseDto | { data: ProductResponseDto }): ProductEntity {
    const raw = dto && 'data' in dto ? dto.data : dto;
    if (!raw?.id || !raw.name || !raw.slug || !raw.category || !raw.status) {
      throw new Error('The server returned incomplete product details. Please reload and try again.');
    }

    return {
      ...raw,
      status: raw.status,
      screenshots: Array.isArray(raw.screenshots) ? raw.screenshots : [],
      techStack: Array.isArray(raw.techStack) ? raw.techStack : [],
      isFeatured: Boolean(raw.isFeatured),
      order: raw.order ?? 0,
    };
  },

  toEntityList(items: (ProductResponseDto | ProductEntity)[]): ProductEntity[] {
    if (!Array.isArray(items)) throw new Error('The server returned an invalid product list.');
    return items.map((i) => this.toEntity(i as ProductResponseDto));
  },

  toPaginated(dto: PaginatedProductsResponseDto | ProductResponseDto[]): {
    products: ProductEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } {
    if (Array.isArray(dto)) {
      const products = this.toEntityList(dto);
      return {
        products,
        total: products.length,
        page: 1,
        limit: products.length || 20,
        totalPages: 1,
      };
    }

    const data = this.toEntityList(dto?.data);
    return {
      products: data,
      total: dto?.meta?.pagination?.total ?? data.length,
      page: dto?.meta?.pagination?.page ?? 1,
      limit: dto?.meta?.pagination?.limit ?? 20,
      totalPages: dto?.meta?.pagination?.totalPages ?? 1,
    };
  },
};
