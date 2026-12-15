import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { PublicContactDropdown } from '../PublicContactDropdown';

function renderDropdown(initialRoute = '/') {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[initialRoute]}>
      <PublicContactDropdown />
    </MemoryRouter>,
  );
}

describe('PublicContactDropdown', () => {
  it('renders trigger button labeled Contact with accessibility attributes', () => {
    const html = renderDropdown();

    expect(html).toContain('>Contact<');
    expect(html).toContain('aria-haspopup="true"');
    expect(html).toContain('aria-label="Contact and consultation options"');
  });

  it('renders Book Consultation & Training option linking to /consultations without description', () => {
    const html = renderDropdown();

    expect(html).toContain('href="/consultations"');
    expect(html).toContain('Book Consultation &amp; Training');
    expect(html).not.toContain('Explore open Consultations');
  });

  it('renders Project Scoping & Leads option linking to /leads without description', () => {
    const html = renderDropdown();

    expect(html).toContain('href="/leads"');
    expect(html).toContain('Project Scoping &amp; Leads');
    expect(html).not.toContain('Share project requirements');
  });

  it('renders Contact Us option linking to /contact without description', () => {
    const html = renderDropdown();

    expect(html).toContain('href="/contact"');
    expect(html).toContain('Contact Us');
    expect(html).not.toContain('Send a direct message');
  });

  it('highlights the active section when current route is /consultations', () => {
    const html = renderDropdown('/consultations');

    expect(html).toContain('ring-brand-400');
    expect(html).toContain('bg-brand-50');
  });

  it('highlights the active section when current route is /leads', () => {
    const html = renderDropdown('/leads');

    expect(html).toContain('ring-brand-400');
    expect(html).toContain('bg-brand-50');
  });

  it('highlights the active section when current route is /contact', () => {
    const html = renderDropdown('/contact');

    expect(html).toContain('ring-brand-400');
    expect(html).toContain('bg-brand-50');
  });
});
