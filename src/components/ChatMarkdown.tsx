import { Fragment, memo, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { CheckMarkIcon, CopyDocsIcon } from './NextGenIcons';
import type { PrismTokenNode } from '../lib/prismSetup';
import { triggerCrystalBurst } from '../lib/glassEffects';
import { soundEffects } from '../lib/soundEffects';

type PrismSetupModule = typeof import('../lib/prismSetup');
let cachedPrismModule: PrismSetupModule | null = null;
let prismModulePromise: Promise<PrismSetupModule> | null = null;

function loadPrismSetup(): Promise<PrismSetupModule> {
  if (cachedPrismModule) return Promise.resolve(cachedPrismModule);
  if (!prismModulePromise) {
    prismModulePromise = import('../lib/prismSetup').then((mod) => {
      cachedPrismModule = mod;
      return mod;
    });
  }
  return prismModulePromise;
}

interface ChatMarkdownProps {
  content: string;
}

type Alignment = 'left' | 'center' | 'right';

const ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#34;': '"',
  '&apos;': "'",
  '&#39;': "'",
  '&#x27;': "'",
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&rdquo;': '”',
  '&ldquo;': '“',
  '&ndash;': '–',
  '&mdash;': '—',
  '&nbsp;': ' ',
};

export function decodeSpecialEntities(text: string): string {
  return text.replace(
    /&(?:amp|lt|gt|quot|apos|rsquo|lsquo|rdquo|ldquo|ndash|mdash|nbsp|#34|#39|#x27);/gi,
    (match) => ENTITY_MAP[match.toLowerCase()] ?? match
  );
}

function unescapeMarkdownChars(text: string): string {
  return text.replace(/\\([\\`*_{}[\]()#+\-.!|>~&'"])/g, '$1');
}

function normalizeInput(raw: string): string {
  return decodeSpecialEntities(raw.replace(/\r\n?/g, '\n'));
}

function splitTableRow(line: string): string[] {
  let working = line.trim();
  if (working.startsWith('|')) {
    working = working.slice(1);
  }
  if (working.endsWith('|') && !working.endsWith('\\|')) {
    working = working.slice(0, -1);
  }

  const cells: string[] = [];
  let current = '';
  for (let i = 0; i < working.length; i++) {
    const ch = working[i];
    if (ch === '\\' && i + 1 < working.length && working[i + 1] === '|') {
      current += '|';
      i++;
      continue;
    }
    if (ch === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function parseTableAlignments(delimiterLine: string): Alignment[] | null {
  const trimmed = delimiterLine.trim();
  if (!trimmed.includes('|') && !/^:?-{2,}:?$/.test(trimmed)) {
    return null;
  }
  const cells = splitTableRow(trimmed);
  if (cells.length === 0) return null;

  const alignments: Alignment[] = [];
  for (const cell of cells) {
    if (!/^:?-{2,}:?$/.test(cell)) {
      return null;
    }
    const leftColon = cell.startsWith(':');
    const rightColon = cell.endsWith(':');
    if (leftColon && rightColon) {
      alignments.push('center');
    } else if (rightColon) {
      alignments.push('right');
    } else {
      alignments.push('left');
    }
  }
  return alignments;
}

function isTableStart(lines: string[], index: number): boolean {
  if (index + 1 >= lines.length) return false;
  const headerLine = lines[index].trim();
  const delimLine = lines[index + 1].trim();
  if (!headerLine.includes('|')) return false;
  const alignments = parseTableAlignments(delimLine);
  if (!alignments) return false;
  const headerCells = splitTableRow(headerLine);
  return headerCells.length >= 2 || headerLine.startsWith('|');
}

function renderPlainTextWithLinks(text: string, keyPrefix: string): ReactNode[] {
  const unescaped = unescapeMarkdownChars(text);
  const urlPattern = /(https?:\/\/[^\s<>'"]+)/gi;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = urlPattern.exec(unescaped)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={`${keyPrefix}-t-${idx}`}>
          {unescaped.slice(lastIndex, match.index)}
        </Fragment>
      );
    }

    let rawUrl = match[0];
    let trailing = '';
    while (/[.,;:!?)]$/.test(rawUrl) && (rawUrl.match(/\(/g)?.length ?? 0) <= (rawUrl.match(/\)/g)?.length ?? 0)) {
      trailing = rawUrl.slice(-1) + trailing;
      rawUrl = rawUrl.slice(0, -1);
    }

    const safeLink = getSafeMarkdownHref(rawUrl);
    if (safeLink) {
      nodes.push(
        <a
          key={`${keyPrefix}-u-${idx}`}
          href={safeLink.href}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all font-medium text-[#C8FF00] underline decoration-[#EC4186]/80 underline-offset-2 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
        >
          {rawUrl}
        </a>
      );
      if (trailing) {
        nodes.push(<Fragment key={`${keyPrefix}-tr-${idx}`}>{trailing}</Fragment>);
      }
    } else {
      nodes.push(
        <Fragment key={`${keyPrefix}-fb-${idx}`}>{match[0]}</Fragment>
      );
    }

    lastIndex = urlPattern.lastIndex;
    idx += 1;
  }

  if (lastIndex < unescaped.length) {
    nodes.push(
      <Fragment key={`${keyPrefix}-plain`}>
        {unescaped.slice(lastIndex)}
      </Fragment>
    );
  }

  return nodes.length > 0
    ? nodes
    : [<Fragment key={`${keyPrefix}-empty`}>{unescaped}</Fragment>];
}

function getSafeMarkdownHref(rawHref: string): { href: string; external: boolean } | null {
  const trimmed = rawHref.trim();
  if (!trimmed || !/^(?:https?:\/\/|mailto:)/i.test(trimmed)) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return { href: parsed.toString(), external: true };
    }
    if (parsed.protocol === 'mailto:') {
      return { href: parsed.toString(), external: false };
    }
    return null;
  } catch {
    return null;
  }
}

export function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const inlinePattern =
    /(\\[\\`*_{}[\]()#+\-.!|>~&'"]|`[^`\n]+`|\[[^\]\n]+\]\([^)\n]+\)|<(?:https?:\/\/|mailto:)[^>\s]+>|\*\*\*[^*\n]+?\*\*\*|___[^_\n]+?___|\*\*[^*\n]+?\*\*|__[^_\n]+?__|\*[^\s*\n][^*\n]*[^\s*\n]\*|\*[^\s*\n]\*|\b_[^_\n]+?_\b)/g;

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = inlinePattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        ...renderPlainTextWithLinks(
          text.slice(lastIndex, match.index),
          `${keyPrefix}-txt-${tokenIdx}`
        )
      );
    }

    const token = match[0];
    const tokenKey = `${keyPrefix}-tok-${tokenIdx}`;

    if (token.startsWith('\\') && token.length === 2) {
      nodes.push(<Fragment key={tokenKey}>{token.slice(1)}</Fragment>);
    } else if (token.startsWith('<') && token.endsWith('>') && token.length > 2) {
      const innerUrl = token.slice(1, -1);
      const safeLink = getSafeMarkdownHref(innerUrl);
      if (safeLink) {
        nodes.push(
          <a
            key={tokenKey}
            href={safeLink.href}
            target={safeLink.external ? '_blank' : undefined}
            rel={safeLink.external ? 'noopener noreferrer' : undefined}
            className="break-all font-medium text-[#C8FF00] underline decoration-[#EC4186]/80 underline-offset-2 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
          >
            {innerUrl.replace(/^mailto:/i, '')}
          </a>
        );
      } else {
        nodes.push(...renderPlainTextWithLinks(token, `${tokenKey}-autofb`));
      }
    } else if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      nodes.push(
        <code
          key={tokenKey}
          className="rounded bg-[#081C1D]/85 border border-white/30 px-1.5 py-0.5 font-['ui-monospace',SFMono-Regular,Menlo,Monaco,Consolas,monospace] text-[13px] text-[#C8FF00]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]\n]+)\]\(([^)\n]+)\)$/.exec(token);
      if (linkMatch) {
        const label = linkMatch[1];
        const safeLink = getSafeMarkdownHref(linkMatch[2]);
        if (safeLink) {
          nodes.push(
            <a
              key={tokenKey}
              href={safeLink.href}
              target={safeLink.external ? '_blank' : undefined}
              rel={safeLink.external ? 'noopener noreferrer' : undefined}
              className="font-medium text-[#C8FF00] underline decoration-[#EC4186]/80 underline-offset-2 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
            >
              {renderInlineMarkdown(label, `${tokenKey}-lbl`)}
            </a>
          );
        } else {
          nodes.push(
            <Fragment key={tokenKey}>
              {renderInlineMarkdown(label, `${tokenKey}-lbl`)}
            </Fragment>
          );
        }
      } else {
        nodes.push(...renderPlainTextWithLinks(token, `${tokenKey}-linkfb`));
      }
    } else if (
      (token.startsWith('***') && token.endsWith('***') && token.length > 6) ||
      (token.startsWith('___') && token.endsWith('___') && token.length > 6)
    ) {
      nodes.push(
        <strong key={tokenKey} className="font-bold text-white">
          <em className="italic">
            {renderInlineMarkdown(token.slice(3, -3), `${tokenKey}-bi`)}
          </em>
        </strong>
      );
    } else if (
      (token.startsWith('**') && token.endsWith('**') && token.length > 4) ||
      (token.startsWith('__') && token.endsWith('__') && token.length > 4)
    ) {
      nodes.push(
        <strong key={tokenKey} className="font-bold text-white">
          {renderInlineMarkdown(token.slice(2, -2), `${tokenKey}-b`)}
        </strong>
      );
    } else if (
      (token.startsWith('*') && token.endsWith('*') && token.length > 2) ||
      (token.startsWith('_') && token.endsWith('_') && token.length > 2)
    ) {
      nodes.push(
        <em key={tokenKey} className="italic text-[#FFFFFF]/88">
          {renderInlineMarkdown(token.slice(1, -1), `${tokenKey}-i`)}
        </em>
      );
    } else {
      nodes.push(...renderPlainTextWithLinks(token, `${tokenKey}-fb`));
    }

    lastIndex = inlinePattern.lastIndex;
    tokenIdx++;
  }

  if (lastIndex < text.length) {
    nodes.push(
      ...renderPlainTextWithLinks(
        text.slice(lastIndex),
        `${keyPrefix}-tail`
      )
    );
  }

  return nodes;
}

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*$/;
const BULLET_RE = /^(\s*)(?:[-*+•▪])\s+(.*)$/;
const ORDERED_RE = /^(\s*)(\d+)[.)]\s+(.*)$/;
const BLOCKQUOTE_RE = /^>\s?(.*)$/;
const HR_RE = /^(?:-{3,}|\*{3,}|_{3,})$/;
const FENCE_RE = /^```([a-zA-Z0-9_+-]*)\s*$/;

const TOKEN_COLOR_MAP: Record<string, string> = {
  comment: 'text-[#FFFFFF]/65 italic',
  prolog: 'text-[#FFFFFF]/65 italic',
  doctype: 'text-[#FFFFFF]/65 italic',
  cdata: 'text-[#FFFFFF]/65 italic',
  punctuation: 'text-white/75',
  keyword: 'text-[#EC4186] font-medium',
  atrule: 'text-[#EC4186] font-medium',
  important: 'text-[#C8FF00] font-semibold',
  rule: 'text-[#EC4186] font-medium',
  builtin: 'text-[#C8FF00]',
  'class-name': 'text-[#C8FF00]',
  'type-definition': 'text-[#C8FF00]',
  namespace: 'text-[#FFFFFF]/88',
  function: 'text-white font-medium',
  method: 'text-white font-medium',
  'function-variable': 'text-white',
  string: 'text-[#C8FF00]',
  char: 'text-[#C8FF00]',
  'template-string': 'text-[#C8FF00]',
  'string-interpolation': 'text-[#C8FF00]',
  'attr-value': 'text-[#C8FF00]',
  regex: 'text-[#C8FF00]',
  number: 'text-[#C8FF00]',
  boolean: 'text-[#C8FF00]',
  constant: 'text-[#C8FF00]',
  symbol: 'text-[#C8FF00]',
  operator: 'text-[#FFFFFF]/85',
  entity: 'text-[#FFFFFF]/85',
  url: 'text-[#C8FF00]',
  property: 'text-[#FFFFFF]/88',
  'attr-name': 'text-[#FFFFFF]/88',
  variable: 'text-[#FFFFFF]/88',
  parameter: 'text-[#FFFFFF]/88',
  interpolation: 'text-[#C8FF00]',
  decorator: 'text-[#EC4186]',
  annotation: 'text-[#EC4186]',
  tag: 'text-[#EC4186]',
  deleted: 'text-[#EC4186]',
  inserted: 'text-[#C8FF00]',
  bold: 'font-bold text-white',
  italic: 'italic',
};

function getPrismTokenClass(type: string, alias?: string | string[]): string | undefined {
  if (TOKEN_COLOR_MAP[type]) {
    return TOKEN_COLOR_MAP[type];
  }
  if (typeof alias === 'string' && TOKEN_COLOR_MAP[alias]) {
    return TOKEN_COLOR_MAP[alias];
  }
  if (Array.isArray(alias)) {
    for (const a of alias) {
      if (TOKEN_COLOR_MAP[a]) {
        return TOKEN_COLOR_MAP[a];
      }
    }
  }
  return undefined;
}

function renderPrismTokenNode(node: PrismTokenNode, key: string): ReactNode {
  if (typeof node === 'string') {
    return <Fragment key={key}>{node}</Fragment>;
  }

  const className = getPrismTokenClass(node.type, node.alias);
  const content = node.content;
  let children: ReactNode;

  if (typeof content === 'string') {
    children = content;
  } else if (Array.isArray(content)) {
    children = content.map((child, idx) =>
      renderPrismTokenNode(child as PrismTokenNode, `${key}-${idx}`)
    );
  } else {
    children = renderPrismTokenNode(content as PrismTokenNode, `${key}-0`);
  }

  return (
    <span key={key} className={className}>
      {children}
    </span>
  );
}

const CodeBlock = memo(function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);
  const [prismMod, setPrismMod] = useState<PrismSetupModule | null>(cachedPrismModule);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (prismMod) return;
    let active = true;
    void loadPrismSetup().then((mod) => {
      if (active) setPrismMod(mod);
    });
    return () => {
      active = false;
    };
  }, [prismMod]);

  const tokens = useMemo(
    () => (prismMod ? prismMod.tokenizeCode(code, lang) : null),
    [prismMod, code, lang]
  );
  const displayLang = lang.trim() || 'code';

  const handleCopy = (e: ReactMouseEvent<HTMLButtonElement>) => {
    const buttonEl = e.currentTarget;
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      return;
    }
    soundEffects.playCopy();
    triggerCrystalBurst(buttonEl, 'sparkle');
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 1600);
    void navigator.clipboard.writeText(code).catch(() => {
      // Ignore clipboard permission errors in restricted contexts
    });
  };

  return (
    <div className="my-1.5 overflow-hidden rounded-lg border border-white/30 bg-[#081C1D]/92">
      <div className="flex items-center justify-between gap-2 border-b border-white/25 bg-[#081C1D] px-2.5 py-1">
        <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#C8FF00]">
          {displayLang}
        </span>
        <button
          type="button"
          data-sfx="custom"
          onClick={handleCopy}
          aria-label={copied ? 'Copied code' : 'Copy code'}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11.5px] font-medium text-[#FFFFFF]/85 transition-colors hover:bg-white/15 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
        >
          {copied ? (
            <>
              <CheckMarkIcon surface="dark" tone="lime" className="h-3.5 w-3.5" />
              <span className="text-[#C8FF00]">Copied</span>
            </>
          ) : (
            <>
              <CopyDocsIcon surface="dark" tone="silver" className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-2.5">
        <pre className="m-0 font-['ui-monospace',SFMono-Regular,Menlo,Monaco,Consolas,monospace] text-[13px] leading-relaxed text-[#FFFFFF] whitespace-pre">
          <code>
            {tokens
              ? tokens.map((tok, idx) => renderPrismTokenNode(tok, `tok-${idx}`))
              : code}
          </code>
        </pre>
      </div>
    </div>
  );
});

function isBlockStarter(lines: string[], idx: number): boolean {
  const line = lines[idx];
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (FENCE_RE.test(trimmed)) return true;
  if (HEADING_RE.test(trimmed)) return true;
  if (HR_RE.test(trimmed)) return true;
  if (BLOCKQUOTE_RE.test(trimmed)) return true;
  if (BULLET_RE.test(line)) return true;
  if (ORDERED_RE.test(line)) return true;
  if (isTableStart(lines, idx)) return true;
  return false;
}

function renderBlockquoteLines(quoteLines: string[], keyPrefix: string): ReactNode {
  const cleaned = quoteLines.map((l) => l.replace(/^>\s?/, ''));
  return (
    <blockquote
      key={keyPrefix}
      className="my-1 rounded-r-lg border-l-2 border-[#EC4186] bg-[#081C1D]/62 px-3 py-1.5 text-[#FFFFFF]/88 space-y-1"
    >
      {renderBlocks(cleaned, `${keyPrefix}-bq`)}
    </blockquote>
  );
}

function renderBlocks(lines: string[], keyPrefix: string): ReactNode[] {
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockIdx = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Fenced code block
    const fenceMatch = FENCE_RE.exec(trimmed);
    if (fenceMatch) {
      const lang = fenceMatch[1];
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <CodeBlock
          key={`${keyPrefix}-code-${blockIdx}`}
          code={codeLines.join('\n')}
          lang={lang}
        />
      );
      blockIdx++;
      continue;
    }

    // 2. Markdown table
    if (isTableStart(lines, i)) {
      const headers = splitTableRow(lines[i]);
      const alignments = parseTableAlignments(lines[i + 1]) ?? [];
      i += 2;

      const bodyRows: string[][] = [];
      while (i < lines.length) {
        const rowTrimmed = lines[i].trim();
        if (!rowTrimmed || !rowTrimmed.includes('|')) break;
        if (
          HEADING_RE.test(rowTrimmed) ||
          BLOCKQUOTE_RE.test(rowTrimmed) ||
          FENCE_RE.test(rowTrimmed)
        ) {
          break;
        }
        bodyRows.push(splitTableRow(lines[i]));
        i++;
      }

      const colCount = Math.max(headers.length, alignments.length);

      const alignClass = (colIdx: number) => {
        const align = alignments[colIdx] ?? 'left';
        if (align === 'center') return 'text-center';
        if (align === 'right') return 'text-right';
        return 'text-left';
      };

      blocks.push(
        <div
          key={`${keyPrefix}-tbl-${blockIdx}`}
          className="my-1.5 w-full overflow-x-auto rounded-lg border border-white/30 bg-[#081C1D]/72"
        >
          <table className="w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-[#EC4186]/50 bg-[#081C1D]">
                {Array.from({ length: colCount }, (_, colIdx) => (
                  <th
                    key={`th-${colIdx}`}
                    className={`px-2.5 py-1.5 font-bold text-[#C8FF00] align-top ${alignClass(colIdx)}`}
                  >
                    {renderInlineMarkdown(
                      headers[colIdx] ?? '',
                      `${keyPrefix}-th-${blockIdx}-${colIdx}`
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/20">
              {bodyRows.map((row, rowIdx) => (
                <tr
                  key={`tr-${rowIdx}`}
                  className={rowIdx % 2 === 1 ? 'bg-white/[0.06]' : undefined}
                >
                  {Array.from({ length: colCount }, (_, colIdx) => (
                    <td
                      key={`td-${colIdx}`}
                      className={`px-2.5 py-1.5 text-[#FFFFFF] align-top ${alignClass(colIdx)}`}
                    >
                      {renderInlineMarkdown(
                        row[colIdx] ?? '',
                        `${keyPrefix}-td-${blockIdx}-${rowIdx}-${colIdx}`
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      blockIdx++;
      continue;
    }

    // 3. Headings
    const headingMatch = HEADING_RE.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const styleClass =
        level <= 2
          ? 'text-[15.5px] font-bold text-white border-b border-white/25 pb-0.5'
          : level === 3
            ? 'text-[15px] font-bold text-[#C8FF00]'
            : 'text-[14.5px] font-semibold text-[#FFFFFF]/90';
      blocks.push(
        <div
          key={`${keyPrefix}-h-${blockIdx}`}
          role="heading"
          aria-level={level}
          className={`pt-0.5 leading-snug ${styleClass}`}
        >
          {renderInlineMarkdown(headingText, `${keyPrefix}-h-${blockIdx}`)}
        </div>
      );
      i++;
      blockIdx++;
      continue;
    }

    // 4. Horizontal Rule
    if (HR_RE.test(trimmed)) {
      blocks.push(
        <hr
          key={`${keyPrefix}-hr-${blockIdx}`}
          className="my-1.5 border-white/25"
        />
      );
      i++;
      blockIdx++;
      continue;
    }

    // 5. Blockquote
    if (BLOCKQUOTE_RE.test(trimmed)) {
      const quoteLines: string[] = [];
      while (i < lines.length && BLOCKQUOTE_RE.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim());
        i++;
      }
      blocks.push(
        renderBlockquoteLines(quoteLines, `${keyPrefix}-q-${blockIdx}`)
      );
      blockIdx++;
      continue;
    }

    // 6. Bullet List
    if (BULLET_RE.test(rawLine)) {
      const items: Array<{ indent: number; text: string }> = [];
      while (i < lines.length) {
        const m = BULLET_RE.exec(lines[i]);
        if (!m) break;
        items.push({ indent: m[1].length, text: m[2] });
        i++;
      }
      const baseIndent = items[0]?.indent ?? 0;
      blocks.push(
        <ul
          key={`${keyPrefix}-ul-${blockIdx}`}
          className="list-disc space-y-1 pl-4 text-[#FFFFFF]"
        >
          {items.map((item, itemIdx) => (
            <li
              key={`li-${itemIdx}`}
              className={
                item.indent > baseIndent + 1
                  ? 'ml-3 list-[circle] leading-relaxed'
                  : 'leading-relaxed'
              }
            >
              {renderInlineMarkdown(
                item.text,
                `${keyPrefix}-ul-${blockIdx}-${itemIdx}`
              )}
            </li>
          ))}
        </ul>
      );
      blockIdx++;
      continue;
    }

    // 7. Numbered List
    if (ORDERED_RE.test(rawLine)) {
      const items: Array<{ num: number; indent: number; text: string }> = [];
      while (i < lines.length) {
        const m = ORDERED_RE.exec(lines[i]);
        if (!m) break;
        items.push({
          indent: m[1].length,
          num: Number.parseInt(m[2], 10),
          text: m[3],
        });
        i++;
      }
      const startNum = items[0]?.num ?? 1;
      blocks.push(
        <ol
          key={`${keyPrefix}-ol-${blockIdx}`}
          start={startNum !== 1 ? startNum : undefined}
          className="list-decimal space-y-1 pl-4 text-[#FFFFFF]"
        >
          {items.map((item, itemIdx) => (
            <li key={`oli-${itemIdx}`} className="leading-relaxed">
              {renderInlineMarkdown(
                item.text,
                `${keyPrefix}-ol-${blockIdx}-${itemIdx}`
              )}
            </li>
          ))}
        </ol>
      );
      blockIdx++;
      continue;
    }

    // 8. Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      if (isBlockStarter(lines, i)) break;
      paraLines.push(lines[i]);
      i++;
    }

    if (paraLines.length > 0) {
      blocks.push(
        <p key={`${keyPrefix}-p-${blockIdx}`} className="leading-relaxed">
          {paraLines.map((pLine, pIdx) => (
            <Fragment key={`pl-${pIdx}`}>
              {pIdx > 0 && <br />}
              {renderInlineMarkdown(pLine, `${keyPrefix}-p-${blockIdx}-${pIdx}`)}
            </Fragment>
          ))}
        </p>
      );
      blockIdx++;
    } else {
      // Safety advance if an unexpected line wasn't matched
      blocks.push(
        <p key={`${keyPrefix}-fb-${blockIdx}`} className="leading-relaxed">
          {renderInlineMarkdown(rawLine, `${keyPrefix}-fb-${blockIdx}`)}
        </p>
      );
      i++;
      blockIdx++;
    }
  }

  return blocks;
}

export const ChatMarkdown = memo(function ChatMarkdown({ content }: ChatMarkdownProps) {
  const renderedBlocks = useMemo(() => {
    const normalized = normalizeInput(content);
    const lines = normalized.split('\n');
    return renderBlocks(lines, 'md');
  }, [content]);

  return (
    <div className="space-y-2 break-words text-[14.5px] text-[#FFFFFF]">
      {renderedBlocks}
    </div>
  );
});
