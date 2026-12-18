import { CERTIFICATES } from '../data/certificates';
import {
  ACADEMIC_SUBJECTS,
  AREAS_OF_INTEREST,
  CERTIFICATION_TRACKS,
  HOBBIES,
  INITIAL_PORTFOLIO_ITEMS,
  PROFILE,
  PROOF_METRICS,
  SOFT_SKILLS,
  STRENGTHS,
  TECHNICAL_SKILLS,
  VERIFIED_CERTIFICATES_COUNT,
  VERIFIED_ISSUER_COUNT,
  VERIFIED_PROJECTS,
} from '../data/projects';

export interface LiveClientContext {
  capturedAtIso: string;
  currentPath: string;
  pageTitle: string;
  activeSectionLabel: string;
  visiblePageText: string;
  openModalText: string;
  liveDataDigest: string;
}

const MAX_VISIBLE_PAGE_CHARS = 4000;
const MAX_OPEN_MODAL_CHARS = 1200;
const MAX_DATA_DIGEST_CHARS = 6000;

function collapseLines(raw: string, maxChars: number): string {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const deduped: string[] = [];
  for (const line of lines) {
    if (deduped[deduped.length - 1] !== line) {
      deduped.push(line);
    }
  }

  const joined = deduped.join('\n');
  if (joined.length <= maxChars) return joined;
  return `${joined.slice(0, maxChars - 3).trimEnd()}...`;
}

function extractReadableDomText(root: Element | null, maxChars: number): string {
  if (!root || typeof document === 'undefined') return '';

  const chunks: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;

      const tag = parent.tagName;
      if (
        tag === 'SCRIPT' ||
        tag === 'STYLE' ||
        tag === 'NOSCRIPT' ||
        tag === 'TEMPLATE' ||
        tag === 'SVG'
      ) {
        return NodeFilter.FILTER_REJECT;
      }

      if (
        parent.closest(
          '[data-pearl-chatbot="true"], [aria-hidden="true"], [hidden], .pearl-effects-layer, svg'
        )
      ) {
        return NodeFilter.FILTER_REJECT;
      }

      const text = node.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      if (!text) return NodeFilter.FILTER_SKIP;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let current = walker.nextNode();
  let approxLen = 0;
  while (current && approxLen < maxChars * 1.5) {
    const text = current.textContent?.replace(/\s+/g, ' ').trim();
    if (text) {
      chunks.push(text);
      approxLen += text.length + 1;
    }
    current = walker.nextNode();
  }

  return collapseLines(chunks.join('\n'), maxChars);
}

function buildLiveStructuredDigest(): string {
  const certSummaryByIssuer = new Map<string, string[]>();
  for (const cert of CERTIFICATES) {
    const issuer = cert.issuerShort || cert.issuer;
    const list = certSummaryByIssuer.get(issuer) ?? [];
    list.push(cert.issuedDate ? `${cert.title} (${cert.issuedDate})` : cert.title);
    certSummaryByIssuer.set(issuer, list);
  }

  const certLines = Array.from(certSummaryByIssuer.entries()).map(
    ([issuer, items]) => `- ${issuer} (${items.length}): ${items.join('; ')}`
  );

  const achievementLines = INITIAL_PORTFOLIO_ITEMS.filter(
    (item) => item.category === 'Achievements'
  ).map(
    (item) =>
      `- ${item.title} | Org: ${item.organization} | ${item.timeframe} | ${item.location} — ${item.details}`
  );

  const trackLines = CERTIFICATION_TRACKS.map(
    (track) =>
      `- ${track.number} ${track.provider} [${track.category}]: ${track.courses.join(', ')}`
  );

  const skillLines = TECHNICAL_SKILLS.map(
    (group) => `- ${group.category}: ${group.items.join(', ')}`
  );

  const metricLines = PROOF_METRICS.map(
    (m) => `- ${m.label}: ${m.value} (${m.context})`
  );

  const projectLines = VERIFIED_PROJECTS.map((p) => {
    const desc = p.secondaryDescription
      ? `${p.description} ${p.secondaryDescription}`
      : p.description;
    const links = [
      p.liveUrl ? `Live: ${p.liveUrl}` : '',
      p.githubUrl ? `GitHub: ${p.githubUrl}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
    const visionNote = p.vision ? ` | Vision: ${p.vision}` : '';
    return `- ${p.title} — ${p.subtitle} (${p.status} · Stack: ${p.technology}): ${desc} Features: ${p.features.join(', ')}${visionNote}${links ? ` | ${links}` : ''}`;
  });

  const sections = [
    `[Profile] Name: ${PROFILE.name} | Degree: ${PROFILE.degree} (${PROFILE.yearLabel}, ${PROFILE.academicYear}) | College: ${PROFILE.college} | Location: ${PROFILE.location} | Email: ${PROFILE.email} | Mobile: ${PROFILE.mobile} | LinkedIn: ${PROFILE.linkedinUrl} | GitHub: ${PROFILE.githubUrl}`,
    `[About] ${PROFILE.aboutLead}`,
    `[Career Objective] ${PROFILE.careerObjective}`,
    `[Learning Goal] ${PROFILE.learningGoal}`,
    `[Metrics]\n${metricLines.join('\n')}`,
    `[Projects]\n${projectLines.join('\n')}`,
    `[Sections] Resume (/resume) | Portfolio Presentation (/portfolio-deck, 13 slides)`,
    `[Technical Skills]\n${skillLines.join('\n')}`,
    `[Soft Skills] ${SOFT_SKILLS.join(', ')}`,
    `[Strengths] ${STRENGTHS.join(', ')}`,
    `[Hobbies] ${HOBBIES.join(', ')}`,
    `[Areas of Interest] ${AREAS_OF_INTEREST.map((a) => a.label).join(', ')}`,
    `[Academic Subjects] ${ACADEMIC_SUBJECTS.join(', ')}`,
    `[Achievements]\n${achievementLines.join('\n')}`,
    `[Certification Tracks]\n${trackLines.join('\n')}`,
    `[Certificates Inventory: ${CERTIFICATES.length} live records (${VERIFIED_CERTIFICATES_COUNT} verified across ${VERIFIED_ISSUER_COUNT} issuers)]\n${certLines.join('\n')}`,
  ];

  const joined = sections.join('\n\n');
  if (joined.length <= MAX_DATA_DIGEST_CHARS) return joined;
  return `${joined.slice(0, MAX_DATA_DIGEST_CHARS - 3).trimEnd()}...`;
}

/**
 * Captures a completely fresh, uncached snapshot of the live website DOM and
 * active client data at the exact moment a user asks a question.
 */
export function captureLiveWebsiteContext(): LiveClientContext {
  const capturedAtIso = new Date().toISOString();

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      capturedAtIso,
      currentPath: '/',
      pageTitle: '',
      activeSectionLabel: '',
      visiblePageText: '',
      openModalText: '',
      liveDataDigest: buildLiveStructuredDigest(),
    };
  }

  const currentPath = `${window.location.pathname || '/'}${window.location.hash || ''}`;
  const pageTitle = document.title || '';

  const headerLabelEl = document.querySelector('header span.font-kalam');
  const activeSectionLabel = headerLabelEl?.textContent?.replace(/\s+/g, ' ').trim() || '';

  const mainEl = document.querySelector('main');
  const visiblePageText = extractReadableDomText(mainEl, MAX_VISIBLE_PAGE_CHARS);

  const openDialogs = Array.from(document.querySelectorAll('[role="dialog"]')).filter(
    (el) => !el.closest('[data-pearl-chatbot="true"]')
  );
  const openModalText =
    openDialogs.length > 0
      ? collapseLines(
          openDialogs
            .map((dialog) => extractReadableDomText(dialog, MAX_OPEN_MODAL_CHARS))
            .filter(Boolean)
            .join('\n'),
          MAX_OPEN_MODAL_CHARS
        )
      : '';

  return {
    capturedAtIso,
    currentPath,
    pageTitle,
    activeSectionLabel,
    visiblePageText,
    openModalText,
    liveDataDigest: buildLiveStructuredDigest(),
  };
}
