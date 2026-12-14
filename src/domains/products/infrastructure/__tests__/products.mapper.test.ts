import { describe, it, expect } from 'vitest';
import { productsMapper } from '../products.mapper';
import { ProductCategory } from '../../domain/enums/product-category.enum';
import { ProductStatus } from '../../domain/enums/product-status.enum';
import type { ProductResponseDto } from '../products.dto';

describe('productsMapper', () => {
  it('maps ProductResponseDto to ProductEntity', () => {
    const dto: ProductResponseDto = {
      id: 'prod-1',
      name: 'Veyroo Sentinel Daemon',
      slug: 'veyroo-sentinel-daemon',
      tagline: 'Autonomous distributed tracing and failure injection agent',
      description: 'Ultra-low overhead eBPF monitoring agent',
      screenshots: ['https://cdn.veyroo.tech/img1.png'],
      category: ProductCategory.TOOL,
      techStack: ['Rust', 'eBPF', 'Tokio'],
      status: ProductStatus.LIVE,
      isFeatured: true,
      demoUrl: 'https://sentinel.veyroo.tech/demo',
    };

    const entity = productsMapper.toEntity(dto);
    expect(entity.id).toBe('prod-1');
    expect(entity.name).toBe('Veyroo Sentinel Daemon');
    expect(entity.category).toBe(ProductCategory.TOOL);
    expect(entity.status).toBe(ProductStatus.LIVE);
    expect(entity.techStack).toEqual(['Rust', 'eBPF', 'Tokio']);
    expect(entity.screenshots).toHaveLength(1);
  });

  it('rejects invalid product responses instead of showing a blank product', () => {
    expect(() => productsMapper.toEntity(null as any)).toThrow();
  });

  it('removes cleared links and preserves fields that were not edited', () => {
    const original = productsMapper.toEntity({
      id: 'app', name: 'Example', slug: 'example', category: ProductCategory.SAAS,
      tagline: 'Software', description: 'Software', status: ProductStatus.LIVE,
      pricingUrl: 'https://example.com/pricing', demoUrl: 'https://example.com/demo',
    });
    expect(productsMapper.toUpdate(original, { ...original, pricingUrl: undefined }))
      .toEqual({ pricingUrl: null });
  });
});
