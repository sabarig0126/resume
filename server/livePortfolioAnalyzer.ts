import fs from 'node:fs';
import path from 'node:path';

export interface SanitizedClientLiveContext {
  capturedAtIso: string;
  currentPath: string;
  pageTitle: string;
  activeSectionLabel: string;
  visiblePageText: string;
  openModalText: string;
  liveDataDigest: string;
}

// Fixed, allowlisted source paths inside workspace root (read fresh on every request — never cached)
const ALLOWLISTED_DATA_FILES = [
  'src/data/projects.ts',
  'src/data/certificates.ts',
] as const;

// Ordered by importance so critical portfolio sections (Contact, Projects, Education, Overview, Achievements) always appear cleanly
const ALLOWLISTED_VIEW_FILES = [
  { label: 'Projects Page', relPath: 'src/components/views/ProjectsView.tsx', maxLen: 1200 },
  { label: 'Contact Page', relPath: 'src/components/views/ContactView.tsx', maxLen: 850 },
  { label: 'Education Page', relPath: 'src/components/views/EducationView.tsx', maxLen: 850 },
  { label: 'Overview Page', relPath: 'src/components/views/OverviewView.tsx', maxLen: 900 },
  { label: 'About Me Highlight Modal', relPath: 'src/components/AboutMeHighlightModal.tsx', maxLen: 700 },
  { label: 'Achievements Page', relPath: 'src/components/views/AchievementsView.tsx', maxLen: 800 },
  { label: 'Skills Page', relPath: 'src/components/views/SkillsView.tsx', maxLen: 600 },
  { label: 'Certifications Page', relPath: 'src/components/views/CertificationsView.tsx', maxLen: 600 },
  { label: 'Resume Page', relPath: 'src/components/views/ResumeView.tsx', maxLen: 650 },
  { label: 'Portfolio Presentation Page', relPath: 'src/components/views/PortfolioPdfView.tsx', maxLen: 400 },
  { label: 'Navigation Menu', relPath: 'src/components/Header.tsx', maxLen: 260 },
  { label: 'Footer Links', relPath: 'src/components/SiteFooter.tsx', maxLen: 300 },
  { label: 'Privacy Policy Page', relPath: 'src/components/views/PrivacyPolicyView.tsx', maxLen: 450 },
  { label: 'Terms Page', relPath: 'src/components/views/TermsView.tsx', maxLen: 400 },
] as const;

const MAX_CLIENT_FIELD_CHARS = 6000;
const MAX_TOTAL_SNAPSHOT_CHARS = 17000;

const TECHNICAL_NOISE_TOKENS = new Set([
  'dark',
  'light',
  'pink',
  'lime',
  'silver',
  'custom',
  'button',
  'true',
  'false',
  'noopener noreferrer',
  '_blank',
  'undefined',
  'null',
  'function',
  'change',
  'resize',
  'orientationchange',
  'keydown',
  'mouse',
  'high',
  'low',
  'eager',
  'lazy',
  'auto',
  'async',
  'image/avif',
  'image/webp',
  'dissolve',
  'wait',
  'enter',
  'exit',
  'center',
  'polite',
  'Escape',
  'Enter',
  'Backspace',
  'ArrowLeft',
  'ArrowRight',
  'INPUT',
  'TEXTAREA',
  'BUTTON',
  'ORG',
  'resume',
  'portfolioPdf',
  'achievements',
  'certifications',
  'overview',
  'skills',
  'education',
  'projects',
  'contact',
  'privacy',
  'terms',
  'map-pin',
  'file-text',
  'folder',
  'notebook',
  'shield',
  'projectLightbox',
  'cert-lightbox',
  'portfolio:overlay-blur',
  '--tv-scale',
  '140px 0px',
  '[role="dialog"]',
  '91${mobileDigits}',
]);

function cleanUntrustedText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\[\/?LIVE WEBSITE[^\]]*\]/gi, '')
    .replace(/===\s*(?:END OF |TURN LANGUAGE|REAL-TIME SERVER)[^=]*===/gi, '')
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 3).trimEnd()}...`;
}

export function sanitizeClientLiveContext(raw: unknown): SanitizedClientLiveContext | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const visiblePageText = cleanUntrustedText(obj.visiblePageText, 4000);
  const openModalText = cleanUntrustedText(obj.openModalText, 1200);
  const liveDataDigest = cleanUntrustedText(obj.liveDataDigest, MAX_CLIENT_FIELD_CHARS);

  if (!visiblePageText && !liveDataDigest) {
    return null;
  }

  return {
    capturedAtIso: cleanUntrustedText(obj.capturedAtIso, 64),
    currentPath: cleanUntrustedText(obj.currentPath, 160) || '/',
    pageTitle: cleanUntrustedText(obj.pageTitle, 160),
    activeSectionLabel: cleanUntrustedText(obj.activeSectionLabel, 120),
    visiblePageText,
    openModalText,
    liveDataDigest,
  };
}

function readWorkspaceFileFresh(relPath: string): string | null {
  const rootDir = path.resolve(process.cwd());
  const resolved = path.resolve(rootDir, relPath);
  if (!resolved.startsWith(rootDir + path.sep)) {
    return null;
  }
  try {
    return fs.readFileSync(resolved, 'utf8');
  } catch {
    return null;
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\\n/g, ' ')
    .replace(/\\'/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function isTechnicalNoise(normalized: string): boolean {
  if (!normalized || normalized.length < 2) return true;
  if (TECHNICAL_NOISE_TOKENS.has(normalized)) return true;
  if (/^[-|:/.,;()[\]{}]+$/.test(normalized)) return true;
  if (/^\)\s*(?:\)\s*)?:\s*\($/.test(normalized)) return true;
  if (/^\([a-z-]+:\s*[^)]+\)(?:\s+and\s+\([a-z-]+:\s*[^)]+\))?$/.test(normalized)) return true;
  if (
    /^(?:M\d|rgba?\(|linear-gradient|radial-gradient|\/assets\/certificates\/|\/assets\/icons-3d\/|\/assets\/organizations\/)/.test(
      normalized
    )
  ) {
    return true;
  }
  if (/^\$\{[^}]+\}$/.test(normalized)) return true;
  if (
    /(?:^|\s)(?:group-hover:|hover:|focus-visible:|active:|motion-reduce:|sm:|md:|lg:|xl:|bg-\[|text-\[|border-\[|shadow-\[|min-h-\[|max-w-|flex-col|items-center|justify-between|tabular-nums)/.test(
      normalized
    ) &&
    !/[.!?]/.test(normalized)
  ) {
    return true;
  }
  if (/^[a-z0-9_-]+$/.test(normalized) && !normalized.includes(' ') && normalized.length > 16) {
    return true;
  }
  return false;
}

/**
 * Extracts clean, human-readable string literals and visible JSX copy from a TSX/TS file
 * without executing code or relying on cached ESM module imports.
 */
function extractReadableContentFromTsSource(source: string, maxChars: number): string {
  const stripped = source
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

  const collected: string[] = [];
  const seen = new Set<string>();

  const pushUnique = (val: string) => {
    const normalized = decodeHtmlEntities(val);
    if (isTechnicalNoise(normalized)) return;
    if (!seen.has(normalized)) {
      seen.add(normalized);
      collected.push(normalized);
    }
  };

  // Strip JSX className attributes and non-content props before extracting literals
  const sanitizedForStrings = stripped
    .replace(/\{['"]\s+['"]\}/g, ' ')
    .replace(/className\s*=\s*(?:"[^"]*"|'[^']*'|`[^`]*`|\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})/g, '')
    .replace(
      /(?:id|key|alt|imageUrl|badgeLogoUrl|src|srcSet|data-sfx|strokeWidth|surface|tone|accent|glowColor|decoding|loading|fetchPriority|type|accept|target|rel|aria-hidden|role)\s*[:=]\s*['"`][^'"`]*['"`]/g,
      ''
    );

  const quoteMatches = sanitizedForStrings.matchAll(/'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"/g);
  for (const m of quoteMatches) {
    const value = m[1] ?? m[2] ?? '';
    pushUnique(value);
  }

  // Extract visible JSX inner text between tags (avoiding JS expressions containing '?' / '&&' / '===')
  const jsxTextMatches = sanitizedForStrings.matchAll(/>([^<>{};=]+)</g);
  for (const m of jsxTextMatches) {
    const chunk = m[1];
    if (/[()]{1,2}\s*:/.test(chunk)) continue;
    pushUnique(chunk);
  }

  const out = collected.join(' | ');
  if (out.length <= maxChars) return out;
  return `${out.slice(0, maxChars - 3).trimEnd()}...`;
}

function extractConstStringValue(src: string, key: string): string | null {
  const re = new RegExp(`${key}:\\s*(?:\\n\\s*)?'((?:\\\\.|[^'\\\\])*)'`);
  const match = src.match(re);
  return match ? decodeHtmlEntities(match[1]) : null;
}

function extractStringArray(src: string, exportName: string): string[] {
  const re = new RegExp(`export const ${exportName}(?::[^=]+)?\\s*=\\s*\\[([\\s\\S]*?)\\];`);
  const match = src.match(re);
  if (!match) return [];
  const items: string[] = [];
  for (const m of match[1].matchAll(/'((?:\\.|[^'\\])*)'/g)) {
    const val = decodeHtmlEntities(m[1]);
    if (val) items.push(val);
  }
  return items;
}

/**
 * Extracts compact, complete structured data directly from the latest `src/data/projects.ts`
 * and `src/data/certificates.ts` files on disk without redundant prose.
 */
function extractLiveDataFilesFromDisk(): string {
  const parts: string[] = [];

  const projectsSrc = readWorkspaceFileFresh(ALLOWLISTED_DATA_FILES[0]);
  if (projectsSrc) {
    const structuredLines: string[] = [];

    const profileBlock = projectsSrc.match(/export const PROFILE\s*=\s*\{([\s\S]*?)\n\};/)?.[1];
    if (profileBlock) {
      const fields = [
        ['Name', extractConstStringValue(profileBlock, 'name')],
        ['Degree', extractConstStringValue(profileBlock, 'degree')],
        ['Year', extractConstStringValue(profileBlock, 'yearLabel')],
        ['Academic Year', extractConstStringValue(profileBlock, 'academicYear')],
        ['College', extractConstStringValue(profileBlock, 'college')],
        ['Location', extractConstStringValue(profileBlock, 'location')],
        ['Email', extractConstStringValue(profileBlock, 'email')],
        ['Mobile', extractConstStringValue(profileBlock, 'mobile')],
        ['LinkedIn', extractConstStringValue(profileBlock, 'linkedinUrl')],
      ]
        .filter(([, v]) => Boolean(v))
        .map(([k, v]) => `${k}: ${v}`);

      if (fields.length > 0) {
        structuredLines.push(`Profile: ${fields.join(' | ')}`);
      }
      const aboutLead = extractConstStringValue(profileBlock, 'aboutLead');
      const objective = extractConstStringValue(profileBlock, 'careerObjective');
      const goal = extractConstStringValue(profileBlock, 'learningGoal');
      if (aboutLead) structuredLines.push(`About: ${aboutLead}`);
      if (objective) structuredLines.push(`Career Objective: ${objective}`);
      if (goal) structuredLines.push(`Learning Goal: ${goal}`);
    }

    const resumePdf = projectsSrc.match(/export const RESUME_PDF_PATH\s*=\s*'([^']+)'/)?.[1];
    const portfolioPdf = projectsSrc.match(/export const PORTFOLIO_PDF_PATH\s*=\s*'([^']+)'/)?.[1];
    if (resumePdf || portfolioPdf) {
      structuredLines.push(
        `Documents: Resume PDF (${resumePdf ?? 'N/A'}) | Portfolio Deck PDF (${portfolioPdf ?? 'N/A'})`
      );
    }

    // Proof metrics
    const parsedCertCount = Number(
      projectsSrc.match(/VERIFIED_CERTIFICATES_COUNT\s*=\s*(\d+)/)?.[1] ?? ''
    );
    const parsedIssuerCount = Number(
      projectsSrc.match(/VERIFIED_ISSUER_COUNT\s*=\s*(\d+)/)?.[1] ?? ''
    );
    const metricsBlock = projectsSrc.match(/export const PROOF_METRICS[^=]*=\s*\[([\s\S]*?)\n\];/)?.[1];
    if (metricsBlock) {
      const metricItems = metricsBlock.split(/\{(?=\s*value:)/).slice(1);
      const parsedMetrics: string[] = [];
      for (const m of metricItems) {
        const label = extractConstStringValue(m, 'label');
        const valMatch = m.match(/value:\s*(?:'([^']+)'|String\((\w+)\))/);
        let value = valMatch?.[1] ?? valMatch?.[2] ?? '';
        if (value === 'VERIFIED_CERTIFICATES_COUNT' && Number.isFinite(parsedCertCount) && parsedCertCount > 0) {
          value = String(parsedCertCount);
        }
        const ctxMatch = m.match(/context:\s*(?:'((?:\\.|[^'\\])*)'|`([^`]+)`)?/);
        const rawCtx = ctxMatch?.[1] ?? ctxMatch?.[2] ?? '';
        const courseCountStr =
          Number.isFinite(parsedCertCount) && parsedCertCount > 2
            ? String(parsedCertCount - 2)
            : '';
        const issuerCountStr =
          Number.isFinite(parsedIssuerCount) && parsedIssuerCount > 0
            ? String(parsedIssuerCount)
            : '';
        const ctx = decodeHtmlEntities(
          rawCtx
            .replace(/\$\{VERIFIED_CERTIFICATES_COUNT\s*-\s*2\}/g, courseCountStr)
            .replace(/\$\{VERIFIED_ISSUER_COUNT\}/g, issuerCountStr)
        );
        if (label) {
          parsedMetrics.push(`${label}: ${value}${ctx ? ` (${ctx})` : ''}`);
        }
      }
      if (parsedMetrics.length > 0) {
        structuredLines.push(`Metrics & Qualifications: ${parsedMetrics.join(' ; ')}`);
      }
    }

    // Achievements & Non-redundant Portfolio Items
    const portfolioItemsBlock = projectsSrc.match(
      /export const INITIAL_PORTFOLIO_ITEMS[^=]*=\s*\[([\s\S]*?)\n\];/
    )?.[1];
    if (portfolioItemsBlock) {
      const itemBlocks = portfolioItemsBlock.split(/\{\s*id:\s*'/).slice(1);
      const achievementLines: string[] = [];
      for (const block of itemBlocks) {
        const category = extractConstStringValue(block, 'category');
        if (category === 'Certifications') continue; // Full certificate list extracted below
        const title = extractConstStringValue(block, 'title');
        const org = extractConstStringValue(block, 'organization');
        const timeframe = extractConstStringValue(block, 'timeframe');
        const location = extractConstStringValue(block, 'location');
        const details = extractConstStringValue(block, 'details');
        if (title) {
          achievementLines.push(
            `- [${category ?? 'Item'}] ${title} (${org ?? ''}${timeframe ? `, ${timeframe}` : ''}${location ? `, ${location}` : ''}): ${details ?? ''}`
          );
        }
      }
      if (achievementLines.length > 0) {
        structuredLines.push(`Achievements & Academic Records:\n${achievementLines.join('\n')}`);
      }
    }

    // Technical skills
    const techBlock = projectsSrc.match(/export const TECHNICAL_SKILLS\s*=\s*\[([\s\S]*?)\n\];/)?.[1];
    if (techBlock) {
      const catMatches = techBlock.matchAll(/category:\s*'([^']+)'[\s\S]*?items:\s*\[([\s\S]*?)\]/g);
      const groups: string[] = [];
      for (const gm of catMatches) {
        const items = Array.from(gm[2].matchAll(/'((?:\\.|[^'\\])*)'/g)).map((x) =>
          decodeHtmlEntities(x[1])
        );
        groups.push(`${gm[1]}: ${items.join(', ')}`);
      }
      if (groups.length > 0) {
        structuredLines.push(`Technical Skills: ${groups.join(' | ')}`);
      }
    }

    const softSkills = extractStringArray(projectsSrc, 'SOFT_SKILLS');
    const strengths = extractStringArray(projectsSrc, 'STRENGTHS');
    const hobbies = extractStringArray(projectsSrc, 'HOBBIES');
    const academicSubjects = extractStringArray(projectsSrc, 'ACADEMIC_SUBJECTS');
    if (softSkills.length) structuredLines.push(`Soft Skills: ${softSkills.join(', ')}`);
    if (strengths.length) structuredLines.push(`Strengths: ${strengths.join(', ')}`);
    if (hobbies.length) structuredLines.push(`Hobbies: ${hobbies.join(', ')}`);
    if (academicSubjects.length) {
      structuredLines.push(`Academic Subjects: ${academicSubjects.join(', ')}`);
    }

    const interestsBlock = projectsSrc.match(/export const AREAS_OF_INTEREST\s*=\s*\[([\s\S]*?)\n\];/)?.[1];
    if (interestsBlock) {
      const labels = Array.from(interestsBlock.matchAll(/label:\s*'([^']+)'/g)).map((m) =>
        decodeHtmlEntities(m[1])
      );
      if (labels.length) structuredLines.push(`Areas of Interest: ${labels.join(', ')}`);
    }

    if (structuredLines.length > 0) {
      parts.push(`[Live Portfolio Data: projects.ts]\n${structuredLines.join('\n')}`);
    } else {
      const fallbackText = extractReadableContentFromTsSource(projectsSrc, 3200);
      if (fallbackText) parts.push(`[Live Portfolio Data: projects.ts]\n${fallbackText}`);
    }
  }

  const certsSrc = readWorkspaceFileFresh(ALLOWLISTED_DATA_FILES[1]);
  if (certsSrc) {
    const certBlocks = certsSrc.split(/\{\s*id:\s*'cert-/).slice(1);
    const certsByIssuer = new Map<string, string[]>();
    let totalCerts = 0;

    for (const block of certBlocks) {
      const titleMatch = block.match(/title:\s*'((?:\\.|[^'\\])*)'/);
      const issuerMatch =
        block.match(/issuerShort:\s*'((?:\\.|[^'\\])*)'/) ||
        block.match(/issuer:\s*'((?:\\.|[^'\\])*)'/);
      const dateMatch = block.match(/issuedDate:\s*'((?:\\.|[^'\\])*)'/);
      if (titleMatch) {
        totalCerts += 1;
        const issuer = (issuerMatch?.[1] ?? 'Other').trim();
        const title = decodeHtmlEntities(titleMatch[1]);
        const date = dateMatch?.[1]?.trim();
        const arr = certsByIssuer.get(issuer) ?? [];
        arr.push(date ? `${title} (${date})` : title);
        certsByIssuer.set(issuer, arr);
      }
    }

    if (totalCerts > 0) {
      const groupedLines = Array.from(certsByIssuer.entries()).map(
        ([issuer, list]) => `- ${issuer} (${list.length}): ${list.join('; ')}`
      );
      parts.push(
        `[Live Certificates: ${totalCerts} total across ${certsByIssuer.size} organizations]\n${groupedLines.join('\n')}`
      );
    }
  }

  return parts.join('\n\n');
}

function extractLiveViewsFromDisk(): string {
  const viewSummaries: string[] = [];

  for (const view of ALLOWLISTED_VIEW_FILES) {
    const src = readWorkspaceFileFresh(view.relPath);
    if (!src) continue;
    const text = extractReadableContentFromTsSource(src, view.maxLen);
    if (text) {
      viewSummaries.push(`[${view.label}] ${text}`);
    }
  }

  return viewSummaries.join('\n');
}

/**
 * Builds a completely fresh, uncached live snapshot of the portfolio website
 * combining fresh server disk analysis + fresh client DOM snapshot.
 */
export function buildLiveWebsiteSnapshot(
  clientContext: SanitizedClientLiveContext | null,
  analyzedAt: Date = new Date()
): string {
  const sections: string[] = [
    `[LIVE WEBSITE CONTENT SNAPSHOT — ANALYZED FRESH AT ${analyzedAt.toISOString()}]`,
  ];

  if (clientContext) {
    const activePageParts = [
      `Active Route: ${clientContext.currentPath}`,
      clientContext.activeSectionLabel
        ? `Active Section: ${clientContext.activeSectionLabel}`
        : '',
      clientContext.pageTitle ? `Page Title: ${clientContext.pageTitle}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    sections.push(`[Visitor Currently Viewing]\n${activePageParts}`);

    if (clientContext.visiblePageText) {
      sections.push(`[Current Screen Visible DOM Content]\n${clientContext.visiblePageText}`);
    }

    if (clientContext.openModalText) {
      sections.push(`[Currently Open Modal Content]\n${clientContext.openModalText}`);
    }
  }

  const diskData = extractLiveDataFilesFromDisk();
  const diskViews = extractLiveViewsFromDisk();

  if (diskData) {
    sections.push(diskData);
  }
  if (diskViews) {
    sections.push(`[Live Website Pages & Components Content]\n${diskViews}`);
  }

  // Only include client liveDataDigest if server disk analysis wasn't available
  if (!diskData && clientContext?.liveDataDigest) {
    sections.push(`[Live Browser Portfolio Data]\n${clientContext.liveDataDigest}`);
  }

  sections.push('[/LIVE WEBSITE CONTENT SNAPSHOT]');

  const combined = sections.join('\n\n');
  if (combined.length <= MAX_TOTAL_SNAPSHOT_CHARS) {
    return combined;
  }
  return `${combined.slice(0, MAX_TOTAL_SNAPSHOT_CHARS - 42).trimEnd()}\n[/LIVE WEBSITE CONTENT SNAPSHOT]`;
}
