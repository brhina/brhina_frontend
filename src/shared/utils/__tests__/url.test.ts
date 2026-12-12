import { describe, expect, it } from 'vitest';
import {
  buildQueryString,
  isExternalUrl,
  joinPaths,
  parseQueryString,
  sanitizeHref,
} from '../url';

describe('URL Utilities', () => {
  it('builds clean query string omitting null, undefined, or empty values', () => {
    const params = {
      page: 1,
      limit: 20,
      search: 'architecture',
      empty: '',
      skipped: undefined,
      nullVal: null,
    };
    expect(buildQueryString(params)).toBe('?page=1&limit=20&search=architecture');
    expect(buildQueryString({})).toBe('');
    expect(buildQueryString()).toBe('');
  });

  it('parses query string into key-value map', () => {
    expect(parseQueryString('?page=2&limit=50')).toEqual({
      page: '2',
      limit: '50',
    });
    expect(parseQueryString('')).toEqual({});
  });

  it('identifies external and internal URLs', () => {
    expect(isExternalUrl('https://google.com')).toBe(true);
    expect(isExternalUrl('http://veyroo.tech')).toBe(true);
    expect(isExternalUrl('/blog/post-1')).toBe(false);
    expect(isExternalUrl('blog/post-1')).toBe(false);
  });

  it('normalizes and joins path segments cleanly', () => {
    expect(joinPaths('api', 'v1', 'blog')).toBe('api/v1/blog');
    expect(joinPaths('/api/', '/v1/', '/blog/')).toBe('api/v1/blog');
  });

  it('sanitizes href URLs against unsafe protocols while permitting safe origins', () => {
    expect(sanitizeHref('https://veyroo.tech/docs')).toBe('https://veyroo.tech/docs');
    expect(sanitizeHref('mailto:hello@veyrootech.com')).toBe('mailto:hello@veyrootech.com');
    expect(sanitizeHref('tel:+251110000000')).toBe('tel:+251110000000');
    expect(sanitizeHref('/privacy-policy')).toBe('/privacy-policy');
    expect(sanitizeHref('#section-1')).toBe('#section-1');

    expect(sanitizeHref('javascript:alert(1)')).toBe('#');
    expect(sanitizeHref('  JaVaScRiPt:alert(1)  ')).toBe('#');
    expect(sanitizeHref('data:text/html,<script>alert(1)</script>')).toBe('#');
    expect(sanitizeHref('vbscript:msgbox(1)', '/safe')).toBe('/safe');
    expect(sanitizeHref(null)).toBe('#');
  });
});
