import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PortfolioCategoryFilter } from '../components/PortfolioCategoryFilter';
import { PortfolioCategory } from '../../domain/enums/portfolio-category.enum';

describe('PortfolioCategoryFilter', () => {
  it('renders project categories as select options with counts', () => {
    const html = renderToStaticMarkup(
      <PortfolioCategoryFilter
        selectedCategory={PortfolioCategory.WEB}
        onSelectCategory={() => {}}
        counts={{ all: 8, [PortfolioCategory.WEB]: 4 }}
      />,
    );

    expect(html).toContain('<select');
    expect(html).toContain('aria-label="Filter projects by category"');
    expect(html).toContain('All Projects (8)');
    expect(html).toContain(`<option value="${PortfolioCategory.WEB}" selected=""`);
    expect(html).toContain('Web Applications (4)');
    expect(html).not.toContain('<button');
  });
});
