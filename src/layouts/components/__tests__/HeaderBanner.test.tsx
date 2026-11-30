import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { HeaderBanner } from '../HeaderBanner';

describe('HeaderBanner', () => {
  it('renders a centered borderless, backgroundless compact banner with a minimized h1 title', () => {
    const html = renderToStaticMarkup(
      <HeaderBanner
        title="Enterprise Engineering"
        description="Bespoke engineering capabilities built for measurable outcomes."
      >
        <button type="button">Explore</button>
      </HeaderBanner>,
    );

    expect(html).toContain('<h1');
    expect(html).toContain('Enterprise Engineering');
    expect(html).toContain('text-xl');
    expect(html).toContain('sm:text-2xl');
    expect(html).toContain('Bespoke engineering capabilities built for measurable outcomes.');
    expect(html).toContain('Explore');
    expect(html).toContain('text-center');
    expect(html).toContain('items-center');
    expect(html).not.toContain('text-3xl');
    expect(html).not.toContain('sm:text-5xl');
    expect(html).not.toContain('bg-white');
    expect(html).not.toContain('dark:bg-slate-900');
    expect(html).not.toContain('border-slate-200');
    expect(html).not.toContain('rounded-3xl');
    expect(html).not.toContain('shadow-xs');
  });

  it('renders a matching borderless, backgroundless loading skeleton', () => {
    const html = renderToStaticMarkup(
      <HeaderBanner isLoading title="Hidden" description="Hidden" />,
    );

    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('animate-pulse');
    expect(html).not.toContain('Hidden');
    expect(html).not.toContain('bg-white');
    expect(html).not.toContain('border-slate-200');
    expect(html).not.toContain('rounded-3xl');
  });

  it('returns null when empty and not loading', () => {
    const html = renderToStaticMarkup(<HeaderBanner />);
    expect(html).toBe('');
  });
});
