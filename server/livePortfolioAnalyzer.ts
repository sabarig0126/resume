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

// Focus only on modal copy not structured elsewhere
const ALLOWLISTED_VIEW_FILES = [
  { label: 'About Me Highlight Modal', relPath: 'src/components/AboutMeHighlightModal.tsx', maxLen: 200 },
] as const;

const DETAILED_CERT_QUERY_RE =
  /\b(?:certif|certificates?|courses?|badges?|issu(?:er|ed)|dates?|codes?|list|all|every|total|count|nptel|matlab|mathworks|mongodb|infosys|springboard|ibm|simplilearn|tech\s*mahindra|cybersecurity|tedx|illuminate|bootcamp|excel|vba|sql|mysql|linux|unix|ethical|vector|rag|agent|symbolic|coder|statistic|probabilit|linear|grouped|subsets|tables|machine\s*learning|\bml\b|11133234)\b/i;

const MAX_CLIENT_FIELD_CHARS = 1200;
const MAX_DEFAULT_SNAPSHOT_CHARS = 4400;
const MAX_DETAILED_SNAPSHOT_CHARS = 7400;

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
  'assertive',
  'idle',
  'success',
  'error',
  'hidden',
  'off',
  'POST',
  'Tab',
  'access_key',
  'from_name',
  'company_name',
  'subject',
  'email',
  'message',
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

  const visiblePageText = cleanUntrustedText(obj.visiblePageText, 1400);
  const openModalText = cleanUntrustedText(obj.openModalText, 700);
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
  if (/:not\(|\[tabindex|querySelector/.test(normalized)) return true;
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
      /(?:id|key|name|htmlFor|alt|imageUrl|badgeLogoUrl|src|srcSet|data-sfx|strokeWidth|surface|tone|accent|glowColor|decoding|loading|fetchPriority|type|method|autoComplete|accept|target|rel|aria-hidden|aria-labelledby|aria-describedby|role)\s*[:=]\s*['"`][^'"`]*['"`]/g,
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
function extractLiveDataFilesFromDisk(includeDetailedCerts: boolean): string {
  const parts: string[] = [];

  // Parse certificates.ts first so Key Metrics always resolve live VERIFIED_CERTIFICATES_COUNT & VERIFIED_ISSUER_COUNT
  const certsSrc = readWorkspaceFileFresh(ALLOWLISTED_DATA_FILES[1]);
  const certsByIssuer = new Map<string, string[]>();
  const normalizedIssuers = new Set<string>();
  let totalCerts = 0;

  if (certsSrc) {
    const certBlocks = certsSrc.split(/\{\s*id:\s*'cert-/).slice(1);
    for (const block of certBlocks) {
      const titleMatch = block.match(/title:\s*'((?:\\.|[^'\\])*)'/);
      const issuerFullMatch = block.match(/issuer:\s*'((?:\\.|[^'\\])*)'/);
      const issuerShortMatch = block.match(/issuerShort:\s*'((?:\\.|[^'\\])*)'/);
      const dateMatch = block.match(/issuedDate:\s*'((?:\\.|[^'\\])*)'/);
      const codeMatch = block.match(/certificateCode:\s*'((?:\\.|[^'\\])*)'/);
      if (titleMatch) {
        totalCerts += 1;
        const issuerFull = issuerFullMatch?.[1]?.trim() || '';
        const issuerShort = issuerShortMatch?.[1]?.trim() || '';
        const displayIssuer = (issuerShort || issuerFull || 'Other').trim();
        const canonicalIssuerKey = (issuerFull || issuerShort || 'Other')
          .replace(/\s*\|\s*/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .toLowerCase();
        normalizedIssuers.add(canonicalIssuerKey);

        const title = decodeHtmlEntities(titleMatch[1]);
        const date = dateMatch?.[1]?.trim();
        const code = codeMatch?.[1]?.trim();
        const arr = certsByIssuer.get(displayIssuer) ?? [];
        if (includeDetailedCerts) {
          const metaParts = [date, code ? `Code: ${code}` : ''].filter(Boolean);
          arr.push(metaParts.length > 0 ? `${title} (${metaParts.join(', ')})` : title);
        } else {
          arr.push(title);
        }
        certsByIssuer.set(displayIssuer, arr);
      }
    }
  }

  const liveIssuerCount = normalizedIssuers.size;

  const projectsSrc = readWorkspaceFileFresh(ALLOWLISTED_DATA_FILES[0]);
  if (projectsSrc) {
    const structuredLines: string[] = [];
    let profileGithubUrl: string | null = null;

    const profileBlock = projectsSrc.match(/export const PROFILE\s*=\s*\{([\s\S]*?)\n\};/)?.[1];
    if (profileBlock) {
      profileGithubUrl = extractConstStringValue(profileBlock, 'githubUrl');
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
        ['GitHub', profileGithubUrl],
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

    const contactSrc = readWorkspaceFileFresh('src/components/views/ContactView.tsx');
    if (contactSrc) {
      const calendlyUrl = contactSrc.match(/CALENDLY_BOOKING_URL\s*=\s*'([^']+)'/)?.[1];
      const githubUrl =
        profileGithubUrl || contactSrc.match(/href="(https:\/\/github\.com\/[^"]+)"/)?.[1];
      const extraContacts = [
        githubUrl ? `GitHub: ${githubUrl}` : '',
        calendlyUrl ? `Meeting Booking (Calendly): ${calendlyUrl}` : '',
        'Contact Form: "Message to Sabari" modal available on Contact page',
      ].filter(Boolean);
      if (extraContacts.length > 0) {
        structuredLines.push(`Additional Contact Channels: ${extraContacts.join(' | ')}`);
      }
    }

    structuredLines.push(
      'Sections: Resume (/resume) | Portfolio Presentation (/portfolio-deck, 13 slides)'
    );

    // Projects (extracted fresh from VERIFIED_PROJECTS in projects.ts)
    const verifiedProjectsBlock = projectsSrc.match(
      /export const VERIFIED_PROJECTS[^=]*=\s*\[([\s\S]*?)\n\];/
    )?.[1];
    if (verifiedProjectsBlock) {
      const projChunks = verifiedProjectsBlock.split(/\{\s*id:\s*'/).slice(1);
      const projectSummaries: string[] = [];
      for (const chunk of projChunks) {
        const indexNum = extractConstStringValue(chunk, 'indexNumber') || '';
        const title = extractConstStringValue(chunk, 'title');
        const subtitle = extractConstStringValue(chunk, 'subtitle');
        const status = extractConstStringValue(chunk, 'status');
        const tech = extractConstStringValue(chunk, 'technology');
        const desc = extractConstStringValue(chunk, 'description');
        const secondaryDesc = extractConstStringValue(chunk, 'secondaryDescription');
        const vision = extractConstStringValue(chunk, 'vision');
        const liveUrl = extractConstStringValue(chunk, 'liveUrl');
        const githubUrl = extractConstStringValue(chunk, 'githubUrl');
        const featuresBlock = chunk.match(/features:\s*\[([\s\S]*?)\]/)?.[1];
        const features = featuresBlock
          ? Array.from(featuresBlock.matchAll(/'((?:\\.|[^'\\])*)'/g)).map((m) =>
              decodeHtmlEntities(m[1])
            )
          : [];
        if (title) {
          const fullDesc = [desc, secondaryDesc].filter(Boolean).join(' ');
          projectSummaries.push(
            `${indexNum ? `${indexNum}. ` : ''}${title}${subtitle ? ` — ${subtitle}` : ''} (${status ?? 'Active'}${
              tech ? ` · Tech: ${tech}` : ''
            }${fullDesc ? ` · Summary: ${fullDesc}` : ''}${
              features.length ? ` · Features: ${features.join(', ')}` : ''
            }${vision ? ` · Vision: ${vision}` : ''}${
              liveUrl ? ` · Live: ${liveUrl}` : ''
            }${githubUrl ? ` · GitHub: ${githubUrl}` : ''})`
          );
        }
      }
      if (projectSummaries.length > 0) {
        structuredLines.push(`Projects: ${projectSummaries.join(' | ')}`);
      }
    }

    // Technical skills (placed immediately after Profile & Projects so never clipped)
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

    // Proof metrics (compact single line, synced dynamically with certificates.ts)
    const parsedCertCount =
      totalCerts > 0
        ? totalCerts
        : Number(projectsSrc.match(/VERIFIED_CERTIFICATES_COUNT\s*=\s*(\d+)/)?.[1] ?? '');
    const parsedIssuerCount =
      liveIssuerCount > 0
        ? liveIssuerCount
        : Number(projectsSrc.match(/VERIFIED_ISSUER_COUNT\s*=\s*(\d+)/)?.[1] ?? '');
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
        if (label) {
          parsedMetrics.push(`${label}: ${value}`);
        }
      }
      if (parsedMetrics.length > 0) {
        const issuerNames = Array.from(certsByIssuer.keys()).join(', ');
        const issuerNote =
          Number.isFinite(parsedIssuerCount) && parsedIssuerCount > 0
            ? ` across ${parsedIssuerCount} issuers${issuerNames ? ` (${issuerNames})` : ''}`
            : '';
        structuredLines.push(`Key Metrics: ${parsedMetrics.join(' | ')}${issuerNote}`);
      }
    }

    // Achievements & Academic Records (compact non-redundant lines)
    const portfolioItemsBlock = projectsSrc.match(
      /export const INITIAL_PORTFOLIO_ITEMS[^=]*=\s*\[([\s\S]*?)\n\];/
    )?.[1];
    if (portfolioItemsBlock) {
      const itemBlocks = portfolioItemsBlock.split(/\{\s*id:\s*'/).slice(1);
      const achievementLines: string[] = [];
      for (const block of itemBlocks) {
        const category = extractConstStringValue(block, 'category');
        if (category === 'Certifications') continue;
        const title = extractConstStringValue(block, 'title');
        const org = extractConstStringValue(block, 'organization');
        const timeframe = extractConstStringValue(block, 'timeframe');
        if (title) {
          achievementLines.push(
            `${title} (${org ?? ''}${timeframe ? `, ${timeframe}` : ''})`
          );
        }
      }
      if (achievementLines.length > 0) {
        structuredLines.push(`Achievements & Education: ${achievementLines.join(' ; ')}`);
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
      parts.push(`[Live Portfolio Data: projects.ts & ProjectsView.tsx]\n${structuredLines.join('\n')}`);
    } else {
      const fallbackText = extractReadableContentFromTsSource(projectsSrc, 3200);
      if (fallbackText) parts.push(`[Live Portfolio Data: projects.ts]\n${fallbackText}`);
    }
  }

  if (totalCerts > 0) {
    const displayOrgCount = liveIssuerCount > 0 ? liveIssuerCount : certsByIssuer.size;
    if (includeDetailedCerts) {
      const groupedLines = Array.from(certsByIssuer.entries()).map(
        ([issuer, list]) => `- ${issuer} (${list.length}): ${list.join('; ')}`
      );
      parts.push(
        `[Live Certificates: ${totalCerts} total across ${displayOrgCount} organizations]\n${groupedLines.join('\n')}`
      );
    } else {
      const compactCounts = Array.from(certsByIssuer.entries())
        .map(([issuer, list]) => `${issuer} (${list.length})`)
        .join(', ');
      parts.push(
        `[Live Certificates: ${totalCerts} verified across ${displayOrgCount} organizations] ${compactCounts}`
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
  analyzedAt: Date = new Date(),
  userQuery = ''
): string {
  const includeDetailedCerts =
    Boolean(userQuery && DETAILED_CERT_QUERY_RE.test(userQuery)) ||
    Boolean(clientContext?.currentPath?.includes('certifications'));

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

    if (clientContext.openModalText) {
      sections.push(
        `[Currently Open Modal Content]\n${cleanUntrustedText(clientContext.openModalText, 450)}`
      );
    }
  }

  const diskData = extractLiveDataFilesFromDisk(includeDetailedCerts);
  const diskViews = extractLiveViewsFromDisk();

  // Always place canonical structured live data & certificates before verbose DOM/view text
  if (diskData) {
    sections.push(diskData);
  }
  if (diskViews) {
    sections.push(`[Live Website Pages & Components Content]\n${diskViews}`);
  }
  if (clientContext?.visiblePageText) {
    sections.push(
      `[Current Screen Visible DOM Content]\n${cleanUntrustedText(clientContext.visiblePageText, 480)}`
    );
  }

  // Only include client liveDataDigest if server disk analysis wasn't available
  if (!diskData && clientContext?.liveDataDigest) {
    sections.push(`[Live Browser Portfolio Data]\n${clientContext.liveDataDigest}`);
  }

  sections.push('[/LIVE WEBSITE CONTENT SNAPSHOT]');

  const maxChars = includeDetailedCerts
    ? MAX_DETAILED_SNAPSHOT_CHARS
    : MAX_DEFAULT_SNAPSHOT_CHARS;
  const combined = sections.join('\n\n');
  if (combined.length <= maxChars) {
    return combined;
  }
  return `${combined.slice(0, maxChars - 42).trimEnd()}\n[/LIVE WEBSITE CONTENT SNAPSHOT]`;
}
