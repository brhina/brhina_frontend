import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ServiceCategoryBadge } from '../components/ServiceCategoryBadge';
import { ServiceCategory } from '../../domain/enums/service-category.enum';

describe('ServiceCategoryBadge', () => {
  it('renders Business software label correctly', () => {
    const html = renderToStaticMarkup(
      <ServiceCategoryBadge category={ServiceCategory.CUSTOM_SOFTWARE} />,
    );
    expect(html).toContain('Business software');
  });

  it('renders Subscription software label correctly', () => {
    const html = renderToStaticMarkup(
      <ServiceCategoryBadge category={ServiceCategory.SAAS} />,
    );
    expect(html).toContain('Subscription software');
  });

  it('renders Hosting and backups label correctly', () => {
    const html = renderToStaticMarkup(
      <ServiceCategoryBadge category={ServiceCategory.CLOUD} />,
    );
    expect(html).toContain('Hosting and backups');
  });

  it('renders Team training label correctly', () => {
    const html = renderToStaticMarkup(
      <ServiceCategoryBadge category={ServiceCategory.TRAINING} />,
    );
    expect(html).toContain('Team training');
  });
});
