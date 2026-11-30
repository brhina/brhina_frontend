/**
 * Builds a clean URL query string from an arbitrary parameters object,
 * omitting undefined, null, or empty string values.
 */
export function buildQueryString(params?: Record<string, unknown>): string {
  if (!params) return '';
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined && item !== null) {
          searchParams.append(key, String(item));
        }
      }
    } else {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

/**
 * Parses URL search string into a simple key-value dictionary.
 */
export function parseQueryString(search: string): Record<string, string> {
  if (!search) return {};
  const query = search.startsWith('?') ? search.slice(1) : search;
  const searchParams = new URLSearchParams(query);
  const result: Record<string, string> = {};

  searchParams.forEach((value, key) => {
    result[key] = value;
  });

  return result;
}

/**
 * Tests whether a URL points to an external site.
 */
export function isExternalUrl(url: string): boolean {
  if (!url) return false;
  return /^(https?:)?\/\//.test(url);
}

/**
 * Strips ASCII control/whitespace characters before URL scheme inspection so
 * control-character bypasses (`\t`, `\0`, spaces) are neutralized consistently.
 */
export function normalizeUriForSchemeCheck(raw: string): string {
  let out = '';
  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.charCodeAt(i);
    if (code > 0x20 && code !== 0x7f) {
      out += raw[i];
    }
  }
  return out.toLowerCase();
}

/**
 * Sanitizes dynamic URLs rendered into `<a href>` attributes to block
 * `javascript:`, `data:`, and `vbscript:` XSS injection.
 */
export function sanitizeHref(url?: string | null, fallback = '#'): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;

  const normalized = normalizeUriForSchemeCheck(trimmed);
  if (
    normalized.startsWith('http://') ||
    normalized.startsWith('https://') ||
    normalized.startsWith('mailto:') ||
    normalized.startsWith('tel:') ||
    normalized.startsWith('/') ||
    normalized.startsWith('#')
  ) {
    return trimmed;
  }

  return fallback;
}

/**
 * Normalizes and joins multiple path segments into a clean path string.
 */
export function joinPaths(...paths: string[]): string {
  return paths
    .map((p) => p.replace(/^\/+|\/+$/g, ''))
    .filter(Boolean)
    .join('/');
}
