import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AnalyticsDateRangePicker } from '../components/AnalyticsDateRangePicker';

describe('AnalyticsDateRangePicker', () => {
  it('renders a select option input box with all date ranges', () => {
    const html = renderToStaticMarkup(
      <AnalyticsDateRangePicker value={30} onChange={() => {}} />,
    );

    expect(html).toContain('<select');
    expect(html).toContain('aria-label="Analytics date range filter"');
    expect(html).toContain('<option value="7"');
    expect(html).toContain('Last 7 Days');
    expect(html).toContain('<option value="30" selected=""');
    expect(html).toContain('Last 30 Days');
    expect(html).toContain('<option value="90"');
    expect(html).toContain('Last 90 Days');
    expect(html).not.toContain('<button');
  });
});
