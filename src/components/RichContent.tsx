import React from 'react';
import Link from 'next/link';

interface RichContentProps {
  content: string;
  className?: string;
}

function sanitizeHref(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function renderAnchor(href: string, label: string, key: string): React.ReactNode {
  const safeUrl = sanitizeHref(href);
  if (!safeUrl) {
    return <span key={key}>{label}</span>;
  }
  if (safeUrl.startsWith('/')) {
    return (
      <Link
        key={key}
        href={safeUrl}
        className="text-amber-400 underline decoration-amber-400/50 hover:text-amber-300 transition"
      >
        {label}
      </Link>
    );
  }
  return (
    <a
      key={key}
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="text-amber-400 underline decoration-amber-400/50 hover:text-amber-300 transition break-all"
    >
      {label}
    </a>
  );
}

/**
 * Parses a single line into safe React inline nodes supporting:
 * - Markdown **bold** and __bold__
 * - WhatsApp *bold*, _italic_, ~strikethrough~ (and ~~strikethrough~~)
 * - Inline `code`, [links](url), and bare https:// URLs
 */
export function renderInlineFormatting(text: string, keyPrefix = 'inline'): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Single-pass token scanner ordered from most explicit to single-delimiter forms.
  const tokenRegex =
    /(`[^`\n]+?`)|(\[[^\]\n]+?\]\((?:https?:\/\/[^\s)]+|\/[^\s)]+)\))|(\*\*[^\n]+?\*\*)|(__[^\n]+?__)|(~~[^\n]+?~~)|(\*[^\s*\n](?:[^*\n]*?[^\s*\n])?\*)|((?:^|(?<=[\s(\["'“«]))_[^\s_\n](?:[^_\n]*?[^\s_\n])?_(?=$|[\s.,!?;:)\]"'”»]))|(~[^\s~\n](?:[^~\n]*?[^\s~\n])?~)|(https?:\/\/[^\s<>"'`)\]]+)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const full = match[0];
    const key = `${keyPrefix}-${tokenIdx++}`;

    if (match[1]) {
      // `inline code`
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 font-mono text-[0.88em]"
        >
          {full.slice(1, -1)}
        </code>
      );
    } else if (match[2]) {
      // [label](url)
      const splitIdx = full.indexOf('](');
      const label = full.slice(1, splitIdx);
      const href = full.slice(splitIdx + 2, -1);
      nodes.push(renderAnchor(href, label, key));
    } else if (match[3] || match[4]) {
      // **bold** or __bold__
      const inner = full.slice(2, -2);
      nodes.push(
        <strong key={key} className="font-bold text-white">
          {renderInlineFormatting(inner, key)}
        </strong>
      );
    } else if (match[5]) {
      // ~~strikethrough~~
      const inner = full.slice(2, -2);
      nodes.push(
        <del key={key} className="line-through text-slate-400">
          {renderInlineFormatting(inner, key)}
        </del>
      );
    } else if (match[6]) {
      // WhatsApp *bold*
      const inner = full.slice(1, -1);
      nodes.push(
        <strong key={key} className="font-bold text-white">
          {renderInlineFormatting(inner, key)}
        </strong>
      );
    } else if (match[7]) {
      // _italic_
      const inner = full.slice(1, -1);
      nodes.push(
        <em key={key} className="italic text-slate-100">
          {renderInlineFormatting(inner, key)}
        </em>
      );
    } else if (match[8]) {
      // WhatsApp ~strikethrough~
      const inner = full.slice(1, -1);
      nodes.push(
        <del key={key} className="line-through text-slate-400">
          {renderInlineFormatting(inner, key)}
        </del>
      );
    } else if (match[9]) {
      // Bare URL
      nodes.push(renderAnchor(full, full, key));
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export default function RichContent({ content, className = '' }: RichContentProps) {
  const normalized = (content || '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const blocks: React.ReactNode[] = [];

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block ```
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <pre
          key={`block-${blockKey++}`}
          className="p-4 rounded-xl bg-[#070912] border border-amber-500/20 overflow-x-auto text-xs sm:text-sm font-mono text-amber-200 leading-relaxed"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(
        <hr key={`block-${blockKey++}`} className="border-slate-800 my-6" />
      );
      i++;
      continue;
    }

    // Headings (#, ##, ###, ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].trim();
      const key = `block-${blockKey++}`;

      if (level === 1 || level === 2) {
        blocks.push(
          <h2
            key={key}
            className="text-xl sm:text-2xl font-extrabold text-white pt-3 pb-1 flex items-center gap-2.5"
          >
            <span className="w-1.5 h-6 rounded-full bg-amber-400 shrink-0" />
            <span>{renderInlineFormatting(headingText, key)}</span>
          </h2>
        );
      } else {
        blocks.push(
          <h3
            key={key}
            className="text-lg sm:text-xl font-bold text-amber-300 pt-2"
          >
            {renderInlineFormatting(headingText, key)}
          </h3>
        );
      }
      i++;
      continue;
    }

    // Blockquotes (> quote)
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      const key = `block-${blockKey++}`;
      blocks.push(
        <blockquote
          key={key}
          className="border-l-4 border-amber-400/80 pl-4 py-2 my-3 bg-amber-500/5 rounded-r-xl text-slate-200 italic space-y-1.5"
        >
          {quoteLines.map((qLine, qIdx) => (
            <p key={`${key}-q-${qIdx}`}>{renderInlineFormatting(qLine, `${key}-q-${qIdx}`)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered list (- item, * item, • item)
    if (/^(?:[-•]|\*(?=\s))\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^(?:[-•]|\*(?=\s))\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^(?:[-•]|\*)\s+/, ''));
        i++;
      }
      const key = `block-${blockKey++}`;
      blocks.push(
        <ul key={key} className="space-y-2.5 pl-1">
          {items.map((item, idx) => (
            <li key={`${key}-li-${idx}`} className="flex items-start gap-2.5 text-slate-200 leading-relaxed">
              <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
              <span className="flex-1">{renderInlineFormatting(item, `${key}-li-${idx}`)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. item, 2. item)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: { num: string; text: string }[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const lineTrim = lines[i].trim();
        const m = lineTrim.match(/^(\d+)\.\s+(.+)$/);
        if (m) {
          items.push({ num: m[1], text: m[2] });
        }
        i++;
      }
      const key = `block-${blockKey++}`;
      blocks.push(
        <ol key={key} className="space-y-2.5 pl-1">
          {items.map((item, idx) => (
            <li key={`${key}-ol-${idx}`} className="flex items-start gap-2.5 text-slate-200 leading-relaxed">
              <span className="text-amber-400 font-bold shrink-0 min-w-[1.25rem]">
                {item.num}.
              </span>
              <span className="flex-1">{renderInlineFormatting(item.text, `${key}-ol-${idx}`)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular paragraph (stop at empty lines or structural block markers)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const curTrim = lines[i].trim();
      if (
        !curTrim ||
        curTrim.startsWith('```') ||
        /^(#{1,4})\s+/.test(curTrim) ||
        curTrim.startsWith('>') ||
        /^(?:[-•]|\*(?=\s))\s+/.test(curTrim) ||
        /^\d+\.\s+/.test(curTrim) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(curTrim)
      ) {
        break;
      }
      paraLines.push(lines[i]);
      i++;
    }

    const key = `block-${blockKey++}`;
    blocks.push(
      <p key={key} className="text-slate-200 leading-relaxed">
        {paraLines.map((pLine, pIdx) => (
          <React.Fragment key={`${key}-p-${pIdx}`}>
            {pIdx > 0 && <br />}
            {renderInlineFormatting(pLine, `${key}-p-${pIdx}`)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className={`space-y-4 ${className}`}>{blocks}</div>;
}
