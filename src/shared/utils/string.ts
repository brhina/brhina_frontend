/**
 * Converts text to a clean URL-friendly slug.
 */
export function slugify(text: string): string {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

/**
 * Truncates text cleanly at a specific character limit with ellipsis.
 */
export function truncate(text: string, maxLength: number, ellipsis = '...'): string {
  if (!text || text.length <= maxLength) return text || '';
  return text.slice(0, maxLength).trim() + ellipsis;
}

/**
 * Capitalizes the first letter of a string.
 */
export function capitalize(text: string): string {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Converts a string to Title Case.
 */
export function toTitleCase(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Converts kebab-case or snake_case string into readable title (e.g., "case-studies" -> "Case Studies").
 */
export function kebabToTitle(text: string): string {
  if (!text) return '';
  return text
    .replace(/[-_]+/g, ' ')
    .trim()
    .split(' ')
    .map(capitalize)
    .join(' ');
}

/**
 * Converts camelCase to kebab-case.
 */
export function camelToKebab(text: string): string {
  if (!text) return '';
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
}

/**
 * Extracts uppercase initials from full names (e.g., "John Doe" -> "JD").
 */
export function getInitials(name?: string | null, maxInitials = 2): string {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, maxInitials)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export interface ParsedNarrative {
  overview: string[];
  sections: Array<{ title: string; items: string[] }>;
  outcome?: string;
}

/**
 * Splits multi-section product or case-study prose (with `Heading:\n• item` and
 * `Outcome:` blocks) into clean paragraphs and bullet lists.
 */
export function parseStructuredNarrative(raw: string): ParsedNarrative {
  const blocks = (raw || '')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const overview: string[] = [];
  const sections: Array<{ title: string; items: string[] }> = [];
  let outcome: string | undefined;

  for (const block of blocks) {
    const lines = block.split('\n');
    const firstLine = lines[0]?.trim() ?? '';
    const hasBullets = lines.length > 1 && lines.slice(1).some((l) => /^[•\-*]\s*/.test(l.trim()));

    if (firstLine.endsWith(':') && hasBullets) {
      const items = lines
        .slice(1)
        .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
        .filter(Boolean);
      if (items.length > 0) {
        sections.push({
          title: firstLine.slice(0, -1).trim(),
          items,
        });
      }
    } else if (/^Outcome:/i.test(block)) {
      outcome = block.replace(/^Outcome:\s*/i, '').trim();
    } else {
      overview.push(block);
    }
  }

  return { overview, sections, outcome };
}
