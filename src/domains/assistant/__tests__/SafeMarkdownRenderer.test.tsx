import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { SafeMarkdownRenderer } from '../presentation/components/SafeMarkdownRenderer';

describe('SafeMarkdownRenderer', () => {
  it('renders headings, bold, lists, citations, and internal SPA links cleanly', () => {
    const markdown = [
      '### Veyroo Capabilities',
      'We deliver **Enterprise RAG** systems [1].',
      '- Explore [AI Services](/services/ai)',
      '- External [Docs](https://veyroo.tech/docs)',
    ].join('\n');

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <SafeMarkdownRenderer content={markdown} />
      </MemoryRouter>,
    );

    expect(html).toContain('Veyroo Capabilities');
    expect(html).toContain('<strong');
    expect(html).toContain('[1]');
    expect(html).toContain('href="/services/ai"');
    expect(html).toContain('href="https://veyroo.tech/docs"');
  });

  it('neutralizes unsafe javascript: URI schemes without executing scripts', () => {
    const malicious =
      'Click [Evil Link](javascript:alert(1)) and <script>steal()</script>';

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <SafeMarkdownRenderer content={malicious} />
      </MemoryRouter>,
    );

    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('<script>');
    expect(html).toContain('Evil Link');
  });
});
