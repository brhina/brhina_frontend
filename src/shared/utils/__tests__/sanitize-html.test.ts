import { describe, expect, it } from 'vitest';
import { sanitizeHtml } from '../sanitize-html';

describe('sanitizeHtml', () => {
  it('returns empty string for empty input', () => {
    expect(sanitizeHtml('')).toBe('');
  });

  it('preserves safe semantic rich-text tags and attributes', () => {
    const clean = sanitizeHtml(
      '<h2>Architecture</h2><p class="lead">Built with <strong>strict</strong> rigor.</p><pre><code>const x = 1;</code></pre>',
    );
    expect(clean).toContain('<h2>Architecture</h2>');
    expect(clean).toContain('<p class="lead">Built with <strong>strict</strong> rigor.</p>');
    expect(clean).toContain('<pre><code>const x = 1;</code></pre>');
  });

  it('strips executable script, style, iframe, svg, and form blocks', () => {
    const output = sanitizeHtml(
      '<p>Hello</p><script>alert("xss")</script><style>body{display:none}</style><iframe src="https://evil.test"></iframe><svg onload="alert(1)"><circle /></svg><form action="/steal"><input type="text" /></form><p>World</p>',
    );
    expect(output).toBe('<p>Hello</p><p>World</p>');
    expect(output).not.toContain('script');
    expect(output).not.toContain('iframe');
    expect(output).not.toContain('svg');
    expect(output).not.toContain('form');
  });

  it('strips inline event handlers, style attributes, and javascript: URIs', () => {
    const output = sanitizeHtml(
      '<a href="javascript:alert(1)" onclick="steal()" target="_blank">Click</a><img src="data:text/html,<script>" onerror="alert(1)" style="position:fixed" alt="x">',
    );
    expect(output).toContain('<a href="#" target="_blank" rel="noopener noreferrer">Click</a>');
    expect(output).toContain('<img src="#" alt="x" />');
    expect(output).not.toContain('javascript:');
    expect(output).not.toContain('onclick');
    expect(output).not.toContain('onerror');
    expect(output).not.toContain('style=');
  });

  it('blocks obfuscated whitespace/control-character javascript URIs and keeps valid data images', () => {
    const output = sanitizeHtml(
      '<a href=" java\tscript:alert(2)">Bad</a><img src="data:image/png;base64,iVBORw0KGgo=" alt="ok">',
    );
    expect(output).toContain('<a href="#">Bad</a>');
    expect(output).toContain('<img src="data:image/png;base64,iVBORw0KGgo=" alt="ok" />');
  });
});
