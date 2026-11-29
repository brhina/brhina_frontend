import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { BlogCategoryFilter } from '../components/BlogCategoryFilter';
import { BlogCategoryStatus } from '../../domain/enums/blog-category-status.enum';
import type { BlogCategoryEntity } from '../../domain/entities/blog-category.entity';

const MOCK_CATEGORIES: BlogCategoryEntity[] = [
  {
    id: 'cat-1',
    name: 'Distributed Systems',
    slug: 'distributed-systems',
    order: 1,
    status: BlogCategoryStatus.ACTIVE,
  },
  {
    id: 'cat-2',
    name: 'Cloud Platforms',
    slug: 'cloud-platforms',
    order: 2,
    status: BlogCategoryStatus.ACTIVE,
  },
];

describe('BlogCategoryFilter', () => {
  it('renders category filter options inside a select input and resolves slug selection', () => {
    const html = renderToStaticMarkup(
      <BlogCategoryFilter
        categories={MOCK_CATEGORIES}
        selectedCategoryId="cloud-platforms"
        onSelectCategory={() => {}}
      />,
    );

    expect(html).toContain('<select');
    expect(html).toContain('aria-label="Filter articles by category"');
    expect(html).toContain('<option value="all"');
    expect(html).toContain('All Articles');
    expect(html).toContain('<option value="cat-1"');
    expect(html).toContain('Distributed Systems');
    expect(html).toContain('<option value="cat-2" selected=""');
    expect(html).toContain('Cloud Platforms');
    expect(html).not.toContain('<button');
  });
});
