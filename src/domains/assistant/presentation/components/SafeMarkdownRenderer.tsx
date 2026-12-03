import { Fragment, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { sanitizeHref } from '@/shared/utils/url';
import { cn } from '@/shared/utils/cn';

export interface SafeMarkdownRendererProps {
  content: string;
  onNavigate?: () => void;
  className?: string;
}

function CodeBlock({
  language,
  code,
}: {
  language: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="my-2.5 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-slate-100 dark:border-slate-700">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3 py-1.5 text-[11px] font-mono text-slate-400">
        <span>{language || 'code'}</span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          aria-label="Copy code snippet"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-xs leading-relaxed font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInlineTokens(
  text: string,
  onNavigate?: () => void,
): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern =
    /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[(\d+)\])/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      const label = match[2];
      const rawHref = match[3].trim();
      if (rawHref.startsWith('/')) {
        nodes.push(
          <Link
            key={`link-${keyIdx++}`}
            to={rawHref}
            onClick={onNavigate}
            className="font-semibold text-brand-600 underline decoration-brand-500/40 underline-offset-2 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
          >
            {label}
          </Link>,
        );
      } else {
        const safe = sanitizeHref(rawHref);
        if (safe === '#') {
          nodes.push(
            <span key={`unsafe-${keyIdx++}`} className="font-medium">
              {label}
            </span>,
          );
        } else {
          nodes.push(
            <a
              key={`ext-${keyIdx++}`}
              href={safe}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-semibold text-brand-600 underline decoration-brand-500/40 underline-offset-2 hover:text-brand-700 dark:text-brand-400"
            >
              <span>{label}</span>
              <ExternalLink className="h-3 w-3 inline" aria-hidden="true" />
            </a>,
          );
        }
      }
    } else if (match[4] !== undefined) {
      nodes.push(
        <strong
          key={`b-${keyIdx++}`}
          className="font-semibold text-slate-900 dark:text-white"
        >
          {match[4]}
        </strong>,
      );
    } else if (match[5] !== undefined) {
      nodes.push(
        <em key={`i-${keyIdx++}`} className="italic">
          {match[5]}
        </em>,
      );
    } else if (match[6] !== undefined) {
      nodes.push(
        <code
          key={`c-${keyIdx++}`}
          className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.85em] font-mono text-slate-800 dark:bg-slate-800 dark:text-slate-200"
        >
          {match[6]}
        </code>,
      );
    } else if (match[7] !== undefined) {
      nodes.push(
        <sup
          key={`cit-${keyIdx++}`}
          className="ml-0.5 inline-flex items-center rounded bg-brand-500/15 px-1 py-0.2 text-[10px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300"
        >
          [{match[7]}]
        </sup>,
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/**
 * Pure AST Markdown renderer with strict URI sanitization and internal SPA routing.
 * Never uses dangerouslySetInnerHTML, keeping AI responses immune to XSS injection.
 */
export function SafeMarkdownRenderer({
  content,
  onNavigate,
  className = '',
}: SafeMarkdownRendererProps) {
  if (!content) return null;

  const blocks: ReactNode[] = [];
  const fenceRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const segments: Array<{ type: 'text' | 'code'; value: string; lang?: string }> =
    [];

  let cursor = 0;
  let fenceMatch: RegExpExecArray | null;
  while ((fenceMatch = fenceRegex.exec(content)) !== null) {
    if (fenceMatch.index > cursor) {
      segments.push({
        type: 'text',
        value: content.slice(cursor, fenceMatch.index),
      });
    }
    segments.push({
      type: 'code',
      lang: fenceMatch[1] || 'text',
      value: fenceMatch[2].replace(/\n$/, ''),
    });
    cursor = fenceRegex.lastIndex;
  }
  if (cursor < content.length) {
    segments.push({ type: 'text', value: content.slice(cursor) });
  }

  segments.forEach((seg, segIdx) => {
    if (seg.type === 'code') {
      blocks.push(
        <CodeBlock
          key={`code-${segIdx}`}
          language={seg.lang ?? 'text'}
          code={seg.value}
        />,
      );
      return;
    }

    const lines = seg.value.split(/\r?\n/);
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i += 1;
        continue;
      }

      // Headings
      const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const sizeClass =
          level === 1
            ? 'text-base font-bold'
            : level === 2
              ? 'text-sm font-bold'
              : 'text-xs font-bold uppercase tracking-wide';
        blocks.push(
          <h4
            key={`h-${segIdx}-${i}`}
            className={cn(
              'mt-3 mb-1.5 text-slate-900 dark:text-white',
              sizeClass,
            )}
          >
            {renderInlineTokens(headingMatch[2], onNavigate)}
          </h4>,
        );
        i += 1;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('>')) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i += 1;
        }
        blocks.push(
          <blockquote
            key={`q-${segIdx}-${i}`}
            className="my-2 border-l-2 border-brand-500 pl-3 text-slate-600 dark:text-slate-300 italic"
          >
            {renderInlineTokens(quoteLines.join(' '), onNavigate)}
          </blockquote>,
        );
        continue;
      }

      // Markdown table
      if (
        trimmed.startsWith('|') &&
        i + 1 < lines.length &&
        /^\|[\s:|-]+\|?$/.test(lines[i + 1].trim())
      ) {
        const parseRow = (r: string) =>
          r
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((cell) => cell.trim());

        const headers = parseRow(trimmed);
        i += 2;
        const rows: string[][] = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          rows.push(parseRow(lines[i]));
          i += 1;
        }

        blocks.push(
          <div
            key={`tbl-${segIdx}-${i}`}
            className="my-2.5 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700"
          >
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200">
                <tr>
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} className="px-2.5 py-1.5 font-semibold">
                      {renderInlineTokens(h, onNavigate)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {headers.map((_, cIdx) => (
                      <td key={cIdx} className="px-2.5 py-1.5">
                        {renderInlineTokens(row[cIdx] ?? '', onNavigate)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
        continue;
      }

      // Unordered list
      if (/^[-*+]\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^[-*+]\s+/, ''));
          i += 1;
        }
        blocks.push(
          <ul
            key={`ul-${segIdx}-${i}`}
            className="my-1.5 list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-300"
          >
            {items.map((item, idx) => (
              <li key={idx}>{renderInlineTokens(item, onNavigate)}</li>
            ))}
          </ul>,
        );
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
          i += 1;
        }
        blocks.push(
          <ol
            key={`ol-${segIdx}-${i}`}
            className="my-1.5 list-decimal space-y-1 pl-4 text-slate-700 dark:text-slate-300"
          >
            {items.map((item, idx) => (
              <li key={idx}>{renderInlineTokens(item, onNavigate)}</li>
            ))}
          </ol>,
        );
        continue;
      }

      // Paragraph
      const paraLines: string[] = [trimmed];
      i += 1;
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,4}\s+|[-*+]\s+|\d+\.\s+|>|\|)/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }

      blocks.push(
        <p
          key={`p-${segIdx}-${i}`}
          className="leading-[1.65] text-slate-700 dark:text-slate-200"
        >
          {paraLines.map((pl, pIdx) => (
            <Fragment key={pIdx}>
              {pIdx > 0 && ' '}
              {renderInlineTokens(pl, onNavigate)}
            </Fragment>
          ))}
        </p>,
      );
    }
  });

  return <div className={cn('text-[13.5px] space-y-2', className)}>{blocks}</div>;
}
