/**
 * Allowlist HTML sanitizer for CMS-rendered rich text (such as TipTap blog articles).
 * Preserves semantic formatting tags while stripping executable elements, inline
 * event handlers, and unsafe URI schemes across both SSR and browser runtimes.
 */
import { normalizeUriForSchemeCheck } from './url';

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'hr',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'del',
  'mark',
  'small',
  'sub',
  'sup',
  'blockquote',
  'pre',
  'code',
  'ul',
  'ol',
  'li',
  'a',
  'img',
  'figure',
  'figcaption',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'div',
  'span',
]);

const VOID_TAGS = new Set(['br', 'hr', 'img']);

const GLOBAL_ALLOWED_ATTRS = new Set(['class', 'id', 'title', 'dir', 'lang']);
const TAG_ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(['href', 'target', 'rel']),
  img: new Set(['src', 'alt', 'width', 'height', 'loading']),
  td: new Set(['colspan', 'rowspan']),
  th: new Set(['colspan', 'rowspan', 'scope']),
};

function isSafeAttributeUri(attrName: string, value: string): boolean {
  const normalized = normalizeUriForSchemeCheck(value);
  if (!normalized) return false;
  if (
    normalized.startsWith('http://') ||
    normalized.startsWith('https://') ||
    normalized.startsWith('/') ||
    normalized.startsWith('#')
  ) {
    return true;
  }
  if (attrName === 'href' && (normalized.startsWith('mailto:') || normalized.startsWith('tel:'))) {
    return true;
  }
  if (
    attrName === 'src' &&
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(normalized)
  ) {
    return true;
  }
  return false;
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function sanitizeHtml(dirtyHtml: string): string {
  if (!dirtyHtml) return '';

  // 1. Strip dangerous tag blocks completely (including text inside <script>/<style>/<svg>)
  let html = dirtyHtml
    .replace(
      /<(script|style|iframe|object|embed|svg|math|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/gi,
      '',
    )
    .replace(
      /<\/?(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select|option|base|meta|link|frame|frameset)\b[^>]*>/gi,
      '',
    );

  // 2. Filter every remaining tag and attribute against our strict allowlist
  html = html.replace(
    /<(\/?)([a-zA-Z0-9-]+)([^>]*)>/g,
    (_full, slash: string, rawTag: string, rawAttrs: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) {
        return '';
      }
      if (slash === '/') {
        return VOID_TAGS.has(tag) ? '' : `</${tag}>`;
      }

      const allowedForTag = TAG_ALLOWED_ATTRS[tag];
      const keptAttrs: string[] = [];
      let hasTargetBlank = false;

      const attrRegex =
        /\s+([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
      let match: RegExpExecArray | null;
      while ((match = attrRegex.exec(rawAttrs)) !== null) {
        const attrName = match[1].toLowerCase();
        const attrVal = match[2] ?? match[3] ?? match[4] ?? '';

        if (attrName.startsWith('on') || attrName === 'srcdoc' || attrName === 'style') {
          continue;
        }
        if (!GLOBAL_ALLOWED_ATTRS.has(attrName) && !allowedForTag?.has(attrName)) {
          continue;
        }

        if (attrName === 'href' || attrName === 'src') {
          if (!isSafeAttributeUri(attrName, attrVal)) {
            keptAttrs.push(`${attrName}="#"`);
            continue;
          }
        }

        if (tag === 'a' && attrName === 'target' && attrVal === '_blank') {
          hasTargetBlank = true;
        }

        keptAttrs.push(`${attrName}="${escapeAttr(attrVal)}"`);
      }

      if (tag === 'a' && hasTargetBlank) {
        const hasRel = keptAttrs.some((a) => a.startsWith('rel='));
        if (!hasRel) {
          keptAttrs.push('rel="noopener noreferrer"');
        }
      }

      const attrStr = keptAttrs.length > 0 ? ` ${keptAttrs.join(' ')}` : '';
      return VOID_TAGS.has(tag) ? `<${tag}${attrStr} />` : `<${tag}${attrStr}>`;
    },
  );

  return html;
}
