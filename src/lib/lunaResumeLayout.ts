import {
  getWebsiteResumeContent,
  type WebsiteResumeContent,
} from '../data/websiteResumeContent';
import type { LunaFontStyle } from './lunaPdfFonts';

export const RESUME_PAGE_WIDTH_MM = 297; // A4 Landscape width matching wide newspaper broadsheet
export const RESUME_PAGE_HEIGHT_MM = 210; // A4 Landscape height
export const MM_TO_PT = 72 / 25.4;

export type ResumeFontRole = 'serif' | 'sans';

export interface TextRun {
  text: string;
  fontStyle: LunaFontStyle;
  color?: string;
  /** Optional inline crescent mark drawn immediately after this run */
  trailingMoon?: boolean;
}

export type ResumePrimitive =
  | {
      kind: 'rect';
      x: number;
      y: number;
      w: number;
      h: number;
      rx?: number;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      opacity?: number;
    }
  | {
      kind: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      color: string;
      width: number;
      dash?: [number, number];
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      fill: string;
    }
  | {
      kind: 'image';
      x: number;
      y: number;
      w: number;
      h: number;
      src: string;
      alt?: string;
    }
  | {
      kind: 'text';
      x: number;
      y: number;
      lines: string[];
      fontRole: ResumeFontRole;
      fontFamily: string;
      fontSizePt: number;
      fontStyle: LunaFontStyle;
      color: string;
      align?: 'left' | 'center' | 'right';
      lineHeightMm: number;
      letterSpacingEm?: number;
    };

export interface ResumeScene {
  widthMm: number;
  heightMm: number;
  sansFontName: string;
  serifFontName: string;
  primitives: ResumePrimitive[];
}

export interface TextMeasurer {
  splitText: (
    text: string,
    maxWidthMm: number,
    fontSizePt: number,
    fontStyle: LunaFontStyle,
    fontRole?: ResumeFontRole
  ) => string[];
  measureWidth: (
    text: string,
    fontSizePt: number,
    fontStyle: LunaFontStyle,
    fontRole?: ResumeFontRole
  ) => number;
}

// Exact website newspaper broadsheet color tokens (from ResumeView.tsx & index.css)
export const WEBSITE_RESUME_COLORS = {
  paper: '#F5F2EB',
  paperBorder: '#BDB8AC',
  inkPrimary: '#111111',
  inkBody: '#1D1D1D',
  inkSecondary: '#2B2B2B',
  inkDateline: '#222222',
  inkSubtitle: '#252525',
  inkMuted: '#4D4D4D',
  inkInstitution: '#454545',
  inkFooter: '#3D3D3D',
  inkStrongRule: '#1A1A1A',
  inkSubtleRule: '#C9C4BA',
  inkColumnRule: '#CEC9BF',
  inkDottedRule: '#9F9A8F',
  badgeFill: '#EBE7DD',
  badgeBorder: '#A9A499',
  pinkAccent: '#EC4186',
  logoCardBg: '#081C1D',
  logoCardBorder: '#5A5851',
  logoCardCornerTint: '#361E2B',
  moonGold: '#FACC15',
} as const;

interface InlineSegment {
  text: string;
  xOffsetMm: number;
  widthMm: number;
  fontStyle: LunaFontStyle;
  color: string;
  trailingMoon?: boolean;
}

interface WrappedInlineLine {
  segments: InlineSegment[];
}

/**
 * Splits a mixed-style inline paragraph (e.g. bold label + normal body) into exact lines
 * using real jsPDF font width metrics so preview & exported PDF wrap identically.
 */
function wrapInlineRuns(
  measurer: TextMeasurer,
  runs: TextRun[],
  maxWidthMm: number,
  fontSizePt: number,
  fontRole: ResumeFontRole,
  defaultColor: string
): WrappedInlineLine[] {
  interface Token {
    text: string;
    isSpace: boolean;
    fontStyle: LunaFontStyle;
    color: string;
    trailingMoon?: boolean;
  }

  const tokens: Token[] = [];
  for (const run of runs) {
    const color = run.color ?? defaultColor;
    const parts = run.text.split(/(\s+)/);
    parts.forEach((part, idx) => {
      if (!part) return;
      const isLast = idx === parts.length - 1;
      tokens.push({
        text: part,
        isSpace: /^\s+$/.test(part),
        fontStyle: run.fontStyle,
        color,
        trailingMoon: isLast ? run.trailingMoon : undefined,
      });
    });
  }

  const moonSlotMm = (fontSizePt / MM_TO_PT) * 0.92;
  const lines: WrappedInlineLine[] = [];
  let current: InlineSegment[] = [];
  let cursorX = 0;

  const pushCurrentLine = () => {
    while (current.length > 0 && /^\s+$/.test(current[current.length - 1].text)) {
      current.pop();
    }
    if (current.length > 0) {
      lines.push({ segments: current });
    }
    current = [];
    cursorX = 0;
  };

  for (const tok of tokens) {
    if (tok.isSpace) {
      if (current.length === 0) continue;
      const spaceW = measurer.measureWidth(' ', fontSizePt, tok.fontStyle, fontRole);
      if (cursorX + spaceW <= maxWidthMm) {
        current.push({
          text: ' ',
          xOffsetMm: cursorX,
          widthMm: spaceW,
          fontStyle: tok.fontStyle,
          color: tok.color,
        });
        cursorX += spaceW;
      }
      continue;
    }

    const extraW = tok.trailingMoon ? moonSlotMm : 0;
    const wordW = measurer.measureWidth(tok.text, fontSizePt, tok.fontStyle, fontRole) + extraW;

    if (current.length > 0 && cursorX + wordW > maxWidthMm + 0.01) {
      pushCurrentLine();
    }

    // Handle very long unbroken tokens (such as emails) cleanly
    if (current.length === 0 && wordW > maxWidthMm) {
      const broken = measurer.splitText(tok.text, maxWidthMm, fontSizePt, tok.fontStyle, fontRole);
      broken.forEach((chunk, ci) => {
        const isFinal = ci === broken.length - 1;
        const chunkW =
          measurer.measureWidth(chunk, fontSizePt, tok.fontStyle, fontRole) +
          (isFinal && tok.trailingMoon ? moonSlotMm : 0);
        current.push({
          text: chunk,
          xOffsetMm: cursorX,
          widthMm: chunkW,
          fontStyle: tok.fontStyle,
          color: tok.color,
          trailingMoon: isFinal ? tok.trailingMoon : undefined,
        });
        cursorX += chunkW;
        if (!isFinal) pushCurrentLine();
      });
      continue;
    }

    current.push({
      text: tok.text,
      xOffsetMm: cursorX,
      widthMm: wordW,
      fontStyle: tok.fontStyle,
      color: tok.color,
      trailingMoon: tok.trailingMoon,
    });
    cursorX += wordW;
  }

  pushCurrentLine();
  return lines;
}

function splitProjectLabelRuns(label: string, detail: string): TextRun[] {
  // Preserve visual golden crescent icon on "AI Portfolio & Luna🌜:" without PDF tofu glyphs
  const moonMarker = '🌜';
  if (label.includes(moonMarker)) {
    const [before, after] = label.split(moonMarker);
    return [
      { text: before, fontStyle: 'bold', color: WEBSITE_RESUME_COLORS.inkPrimary, trailingMoon: true },
      { text: after, fontStyle: 'bold', color: WEBSITE_RESUME_COLORS.inkPrimary },
      { text: ` ${detail}`, fontStyle: 'normal', color: WEBSITE_RESUME_COLORS.inkBody },
    ];
  }
  return [
    { text: label, fontStyle: 'bold', color: WEBSITE_RESUME_COLORS.inkPrimary },
    { text: ` ${detail}`, fontStyle: 'normal', color: WEBSITE_RESUME_COLORS.inkBody },
  ];
}

export function buildWebsiteResumeScene(
  measurer: TextMeasurer,
  portalLogoCardDataUrl: string | null,
  sansFontName = 'LunaDocSans',
  serifFontName = 'times',
  logoCardIsPrecomposed = false,
  resumeContent: WebsiteResumeContent = getWebsiteResumeContent()
): ResumeScene {
  const W = RESUME_PAGE_WIDTH_MM;
  const H = RESUME_PAGE_HEIGHT_MM;
  const C = WEBSITE_RESUME_COLORS;
  const primitives: ResumePrimitive[] = [];
  const { copy, headings } = resumeContent;

  const fontFor = (role: ResumeFontRole) => (role === 'serif' ? serifFontName : sansFontName);

  const pushText = (
    text: string | string[],
    x: number,
    y: number,
    fontSizePt: number,
    fontStyle: LunaFontStyle,
    color: string,
    options?: {
      role?: ResumeFontRole;
      align?: 'left' | 'center' | 'right';
      lineHeightFactor?: number;
      letterSpacingEm?: number;
    }
  ) => {
    const role = options?.role ?? 'serif';
    const lines = Array.isArray(text) ? text : [text];
    const lineHeightMm = (fontSizePt / MM_TO_PT) * (options?.lineHeightFactor ?? 1.28);
    primitives.push({
      kind: 'text',
      x,
      y,
      lines,
      fontRole: role,
      fontFamily: fontFor(role),
      fontSizePt,
      fontStyle,
      color,
      align: options?.align,
      lineHeightMm,
      letterSpacingEm: options?.letterSpacingEm,
    });
    return lines.length * lineHeightMm;
  };

  const pushInlineParagraph = (
    runs: TextRun[],
    x: number,
    baselineY: number,
    maxWidthMm: number,
    fontSizePt: number,
    defaultColor: string,
    lineHeightFactor = 1.3,
    role: ResumeFontRole = 'serif'
  ) => {
    const wrapped = wrapInlineRuns(measurer, runs, maxWidthMm, fontSizePt, role, defaultColor);
    const lineHeightMm = (fontSizePt / MM_TO_PT) * lineHeightFactor;
    const moonR = (fontSizePt / MM_TO_PT) * 0.34;

    wrapped.forEach((line, li) => {
      const ly = baselineY + li * lineHeightMm;
      for (const seg of line.segments) {
        if (seg.text !== ' ') {
          primitives.push({
            kind: 'text',
            x: x + seg.xOffsetMm,
            y: ly,
            lines: [seg.text],
            fontRole: role,
            fontFamily: fontFor(role),
            fontSizePt,
            fontStyle: seg.fontStyle,
            color: seg.color,
            lineHeightMm,
          });
        }
        if (seg.trailingMoon) {
          const textW = measurer.measureWidth(seg.text, fontSizePt, seg.fontStyle, role);
          const cx = x + seg.xOffsetMm + textW + moonR * 1.65;
          const cy = ly - (fontSizePt / MM_TO_PT) * 0.27;
          primitives.push({ kind: 'circle', cx, cy, r: moonR, fill: C.moonGold });
          primitives.push({
            kind: 'circle',
            cx: cx - moonR * 0.38,
            cy: cy - moonR * 0.14,
            r: moonR * 0.85,
            fill: C.paper,
          });
        }
      }
    });

    return wrapped.length * lineHeightMm;
  };

  const pushBulletSquare = (x: number, baselineY: number, fontSizePt: number) => {
    const em = fontSizePt / MM_TO_PT;
    const sq = Math.max(0.95, em * 0.36);
    primitives.push({
      kind: 'rect',
      x,
      y: baselineY - em * 0.48,
      w: sq,
      h: sq,
      fill: C.pinkAccent,
    });
  };

  const pushSectionHeading = (
    eyebrow: string,
    heading: string,
    x: number,
    yTop: number,
    w: number,
    withBottomRule = true
  ) => {
    const eyebrowPt = 6.2;
    const headingPt = 8.8;
    const eyebrowBase = yTop + (eyebrowPt / MM_TO_PT) * 0.88;
    pushText(eyebrow, x, eyebrowBase, eyebrowPt, 'bold', C.pinkAccent, {
      role: 'sans',
      letterSpacingEm: 0.08,
      lineHeightFactor: 1.0,
    });
    const headingBase = eyebrowBase + (headingPt / MM_TO_PT) * 1.06 + 0.55;
    pushText(heading, x, headingBase, headingPt, 'bolditalic', C.inkPrimary, {
      role: 'sans',
      lineHeightFactor: 1.0,
    });
    let nextY = headingBase + 1.35;
    if (withBottomRule) {
      primitives.push({
        kind: 'line',
        x1: x,
        y1: nextY,
        x2: x + w,
        y2: nextY,
        color: '#525252',
        width: 0.25,
      });
      nextY += 1.6;
    } else {
      nextY += 0.7;
    }
    return nextY;
  };

  const pushHorizontalRule = (
    x1: number,
    x2: number,
    y: number,
    color: string = C.inkSubtleRule,
    width = 0.22,
    dash?: [number, number]
  ) => {
    primitives.push({ kind: 'line', x1, y1: y, x2, y2: y, color, width, dash });
  };

  // ── 1. Cream Paper Broadsheet Background ──────────────────────────────────
  primitives.push({
    kind: 'rect',
    x: 0,
    y: 0,
    w: W,
    h: H,
    fill: C.paper,
    stroke: C.paperBorder,
    strokeWidth: 0.35,
  });

  // Subtle corner edge vignette line to echo stacked cream broadsheet
  primitives.push({
    kind: 'rect',
    x: 1.1,
    y: 1.1,
    w: W - 2.2,
    h: H - 2.2,
    stroke: '#E4DFD4',
    strokeWidth: 0.25,
  });

  const padX = 9.5;
  const contentW = W - padX * 2;
  const xRight = W - padX;

  // ── 2. Top Double Rule & Dateline Bar ─────────────────────────────────────
  const topY = 6.2;
  pushHorizontalRule(padX, xRight, topY, C.inkStrongRule, 0.55);
  pushHorizontalRule(padX, xRight, topY + 0.9, C.inkStrongRule, 0.24);

  const datelineBase = topY + 4.3;
  pushText(copy.datelineLeft, padX, datelineBase, 7.2, 'normal', C.inkDateline, {
    role: 'serif',
  });
  pushText(copy.datelineRight, xRight, datelineBase, 7.2, 'italic', C.inkDateline, {
    role: 'serif',
    align: 'right',
  });
  pushHorizontalRule(padX, xRight, datelineBase + 1.55, '#555555', 0.22);

  // ── 3. Newspaper Masthead & Subtitle Rule ─────────────────────────────────
  const mastheadBase = datelineBase + 11.4;
  pushText(copy.masthead, W / 2, mastheadBase, 29.5, 'bold', C.inkPrimary, {
    role: 'serif',
    align: 'center',
    letterSpacingEm: 0.04,
  });

  const subRuleTop = mastheadBase + 2.3;
  pushHorizontalRule(padX, xRight, subRuleTop, C.inkStrongRule, 0.24);
  const subBase = subRuleTop + 3.7;
  pushText(copy.subtitle, W / 2, subBase, 7.5, 'italic', C.inkSubtitle, {
    role: 'serif',
    align: 'center',
  });
  const subRuleBottom = subBase + 1.55;
  pushHorizontalRule(padX, xRight, subRuleBottom, C.inkStrongRule, 0.24);

  // ── 4. Bottom Closing Double Ink Rule & Footer ────────────────────────────
  const footerBottomRuleY = H - 10.6;
  pushHorizontalRule(padX, xRight, footerBottomRuleY - 0.85, C.inkStrongRule, 0.22);
  pushHorizontalRule(padX, xRight, footerBottomRuleY, C.inkStrongRule, 0.55);

  const footerBase = H - 6.9;
  pushText(copy.footerLeft, padX, footerBase, 7.0, 'italic', C.inkFooter, {
    role: 'serif',
  });
  pushText(
    copy.footerRight.toUpperCase(),
    xRight,
    footerBase,
    6.7,
    'bold',
    C.inkFooter,
    {
      role: 'serif',
      align: 'right',
      letterSpacingEm: 0.05,
    }
  );

  // ── 5. 3-Column Broadsheet Grid (4.6fr : 3.8fr : 3.6fr) ───────────────────
  const gridTop = subRuleBottom + 3.6;
  const gridBottom = footerBottomRuleY - 4.4;
  const colGap = 3.7;

  const c1W = contentW * (4.6 / 12) - colGap;
  const c1X = padX;
  const div1X = c1X + c1W + colGap;

  const c2X = div1X + colGap;
  const c2W = contentW * (3.8 / 12) - colGap * 2;
  const div2X = c2X + c2W + colGap;

  const c3X = div2X + colGap;
  const c3W = xRight - c3X;

  // Vertical column ink rules
  primitives.push({
    kind: 'line',
    x1: div1X,
    y1: gridTop,
    x2: div1X,
    y2: gridBottom,
    color: C.inkColumnRule,
    width: 0.22,
  });
  primitives.push({
    kind: 'line',
    x1: div2X,
    y1: gridTop,
    x2: div2X,
    y2: gridBottom,
    color: C.inkColumnRule,
    width: 0.22,
  });

  // ══════════════════════════════════════════════════════════════════════════
  // COLUMN 1: Lead Story + App Logo + Education + Achievements + Projects
  // ══════════════════════════════════════════════════════════════════════════
  let y1 = gridTop;

  // Lead Feature Story + Official Portfolio App Logo
  const logoCardSize = 23.8;
  const logoX = c1X + c1W - logoCardSize;
  const logoY = y1 + 0.6;
  const leadTextW = c1W - logoCardSize - 4.0;

  // Eyebrow & headline
  const leadEyebrowBase = y1 + 2.0;
  pushText(copy.leadEyebrow, c1X, leadEyebrowBase, 6.2, 'bold', C.pinkAccent, {
    role: 'sans',
    letterSpacingEm: 0.08,
  });

  const leadHeadlinePt = 11.4;
  const leadHeadlineLines = measurer.splitText(
    copy.leadHeadline,
    leadTextW,
    leadHeadlinePt,
    'bolditalic',
    'sans'
  );
  const leadHeadlineBase = leadEyebrowBase + 4.3;
  const leadHeadlineH = pushText(
    leadHeadlineLines,
    c1X,
    leadHeadlineBase,
    leadHeadlinePt,
    'bolditalic',
    C.inkPrimary,
    { role: 'sans', lineHeightFactor: 1.08 }
  );

  const bylineBase = leadHeadlineBase + leadHeadlineH - 0.6;
  pushText(copy.leadByline, c1X, bylineBase, 6.8, 'italic', C.inkMuted, {
    role: 'serif',
  });

  let leadBodyY = bylineBase + 3.4;
  leadBodyY += pushInlineParagraph(
    [
      { text: copy.careerObjectiveLabel, fontStyle: 'bold', color: C.inkPrimary },
      { text: ` ${copy.careerObjectiveText}`, fontStyle: 'normal', color: C.inkBody },
    ],
    c1X,
    leadBodyY,
    leadTextW,
    7.25,
    C.inkBody,
    1.32
  );
  leadBodyY += 1.6;
  leadBodyY += pushInlineParagraph(
    [
      { text: copy.academicFocusLabel, fontStyle: 'bold', color: C.inkPrimary },
      { text: ` ${copy.academicFocusText}`, fontStyle: 'normal', color: C.inkSecondary },
    ],
    c1X,
    leadBodyY,
    leadTextW,
    7.05,
    C.inkSecondary,
    1.3
  );

  // Official Portfolio App Logo Card (Fig. 1)
  if (portalLogoCardDataUrl && logoCardIsPrecomposed) {
    primitives.push({
      kind: 'image',
      x: logoX,
      y: logoY,
      w: logoCardSize,
      h: logoCardSize,
      src: portalLogoCardDataUrl,
      alt: copy.logoAlt,
    });
  } else {
    primitives.push({
      kind: 'rect',
      x: logoX,
      y: logoY,
      w: logoCardSize,
      h: logoCardSize,
      rx: 2.6,
      fill: C.logoCardBg,
      stroke: C.logoCardBorder,
      strokeWidth: 0.3,
    });
    if (portalLogoCardDataUrl) {
      const imgPad = 2.6;
      primitives.push({
        kind: 'image',
        x: logoX + imgPad,
        y: logoY + imgPad,
        w: logoCardSize - imgPad * 2,
        h: logoCardSize - imgPad * 2,
        src: portalLogoCardDataUrl,
        alt: copy.logoAlt,
      });
    }
  }

  // Figure caption centered beneath logo box
  const captionLines = measurer.splitText(
    copy.logoCaption,
    logoCardSize + 3.0,
    6.1,
    'italic',
    'serif'
  );
  const captionH = pushText(
    captionLines,
    logoX + logoCardSize / 2,
    logoY + logoCardSize + 3.1,
    6.1,
    'italic',
    C.inkMuted,
    { align: 'center', lineHeightFactor: 1.22 }
  );

  y1 = Math.max(leadBodyY - 0.5, logoY + logoCardSize + 3.1 + captionH) + 1.2;
  pushHorizontalRule(c1X, c1X + c1W, y1, C.inkSubtleRule, 0.25);

  // Measure lower 3 sections of Column 1 accurately including headings & rules
  const sectionChromeH = 12.2;
  const eduBottomOffset = () => {
    let h = sectionChromeH;
    resumeContent.education.forEach((edu, idx) => {
      const badgeTextW = measurer.measureWidth(edu.score, 6.7, 'bold', 'serif');
      const badgeW = badgeTextW + 3.6;
      const textW = c1W - badgeW - 3.0;
      const tLines = measurer.splitText(edu.title, textW, 7.6, 'bold', 'serif');
      const iLines = measurer.splitText(edu.institution, textW, 6.6, 'italic', 'serif');
      h += Math.max(6.4, tLines.length * 3.15 + iLines.length * 2.75);
      if (idx < resumeContent.education.length - 1) h += 2.6;
    });
    return h;
  };

  const achBottomOffset = () => {
    let h = sectionChromeH;
    resumeContent.achievements.forEach((item, idx) => {
      const wrapped = wrapInlineRuns(
        measurer,
        [
          { text: item.label, fontStyle: 'bold', color: C.inkPrimary },
          { text: ` ${item.detail}`, fontStyle: 'normal', color: C.inkBody },
        ],
        c1W - 2.8,
        7.15,
        'serif',
        C.inkBody
      );
      h += wrapped.length * ((7.15 / MM_TO_PT) * 1.3);
      if (idx < resumeContent.achievements.length - 1) h += 1.35;
    });
    return h;
  };

  const projBottomOffset = () => {
    let h = sectionChromeH;
    resumeContent.projects.forEach((project, idx) => {
      const wrapped = wrapInlineRuns(
        measurer,
        splitProjectLabelRuns(project.label, project.detail),
        c1W - 2.8,
        7.05,
        'serif',
        C.inkBody
      );
      h += wrapped.length * ((7.05 / MM_TO_PT) * 1.3);
      if (idx < resumeContent.projects.length - 1) h += 1.45;
    });
    return h;
  };

  const col1NaturalH = eduBottomOffset() + achBottomOffset() + projBottomOffset();
  const col1AvailH = gridBottom - (y1 + 2.4);
  const col1ExtraGap = Math.max(2.0, Math.min(8.0, (col1AvailH - col1NaturalH) / 2.2));

  // EDUCATION
  y1 += Math.min(4.6, col1ExtraGap * 0.55 + 2.0);
  y1 = pushSectionHeading(
    headings.educationEyebrow,
    headings.educationHeading,
    c1X,
    y1,
    c1W,
    true
  );
  y1 += 1.8;

  resumeContent.education.forEach((edu, idx) => {
    const badgePt = 6.6;
    const badgeTextW = measurer.measureWidth(edu.score, badgePt, 'bold', 'serif');
    const badgeW = badgeTextW + 3.6;
    const badgeH = 4.6;
    const badgeX = c1X + c1W - badgeW;
    const badgeY = y1 - 2.2;

    primitives.push({
      kind: 'rect',
      x: badgeX,
      y: badgeY,
      w: badgeW,
      h: badgeH,
      fill: C.badgeFill,
      stroke: C.badgeBorder,
      strokeWidth: 0.22,
    });
    pushText(edu.score, badgeX + badgeW / 2, badgeY + 3.05, badgePt, 'bold', C.inkPrimary, {
      align: 'center',
    });

    const textW = c1W - badgeW - 3.0;
    const tLines = measurer.splitText(edu.title, textW, 7.6, 'bold', 'serif');
    const tH = pushText(tLines, c1X, y1 + 0.3, 7.6, 'bold', C.inkPrimary, {
      lineHeightFactor: 1.2,
    });
    const iLines = measurer.splitText(edu.institution, textW, 6.6, 'italic', 'serif');
    const iH = pushText(iLines, c1X, y1 + 0.3 + tH - 0.1, 6.6, 'italic', C.inkInstitution, {
      lineHeightFactor: 1.22,
    });

    const rowBottom = Math.max(badgeY + badgeH, y1 + tH + iH - 1.5);
    if (idx < resumeContent.education.length - 1) {
      pushHorizontalRule(c1X, c1X + c1W, rowBottom + 1.3, C.inkDottedRule, 0.2, [0.5, 0.75]);
      y1 = rowBottom + 4.0;
    } else {
      y1 = rowBottom + 1.2;
    }
  });

  // ACHIEVEMENTS
  y1 += col1ExtraGap * 0.75;
  pushHorizontalRule(c1X, c1X + c1W, y1, C.inkSubtleRule, 0.22);
  y1 += 2.8;
  y1 = pushSectionHeading(
    headings.achievementsEyebrow,
    headings.achievementsHeading,
    c1X,
    y1,
    c1W,
    true
  );
  y1 += 2.0;

  resumeContent.achievements.forEach((item, idx) => {
    pushBulletSquare(c1X, y1, 7.15);
    const h = pushInlineParagraph(
      [
        { text: item.label, fontStyle: 'bold', color: C.inkPrimary },
        { text: ` ${item.detail}`, fontStyle: 'normal', color: C.inkBody },
      ],
      c1X + 2.8,
      y1,
      c1W - 2.8,
      7.15,
      C.inkBody,
      1.3
    );
    y1 += h + (idx < resumeContent.achievements.length - 1 ? 1.35 : 0.4);
  });

  // PROJECTS
  y1 = Math.max(y1 + 3.0, gridBottom - projBottomOffset() + 1.2);
  pushHorizontalRule(c1X, c1X + c1W, y1, C.inkSubtleRule, 0.22);
  y1 += 2.8;
  y1 = pushSectionHeading(
    headings.projectsEyebrow,
    headings.projectsHeading,
    c1X,
    y1,
    c1W,
    true
  );
  y1 += 2.0;

  resumeContent.projects.forEach((project, idx) => {
    pushBulletSquare(c1X, y1, 7.05);
    const h = pushInlineParagraph(
      splitProjectLabelRuns(project.label, project.detail),
      c1X + 2.8,
      y1,
      c1W - 2.8,
      7.05,
      C.inkBody,
      1.3
    );
    y1 += h + (idx < resumeContent.projects.length - 1 ? 1.45 : 0);
  });

  // ══════════════════════════════════════════════════════════════════════════
  // COLUMN 2: Certifications & Courses + Academic Learning (anchored bottom)
  // ══════════════════════════════════════════════════════════════════════════
  let y2 = gridTop;
  y2 = pushSectionHeading(
    headings.certificationsEyebrow,
    headings.certificationsHeading,
    c2X,
    y2,
    c2W,
    true
  );
  y2 += 2.1;

  resumeContent.certifications.forEach((cert, idx) => {
    pushBulletSquare(c2X, y2, 7.3);
    const h = pushInlineParagraph(
      [
        { text: cert.label, fontStyle: 'bold', color: C.inkPrimary },
        { text: ` ${cert.detail}`, fontStyle: 'normal', color: '#2D2D2D' },
      ],
      c2X + 2.8,
      y2,
      c2W - 2.8,
      7.3,
      '#2D2D2D',
      1.34
    );
    const itemBottom = y2 + h - 1.8;
    if (idx < resumeContent.certifications.length - 1) {
      pushHorizontalRule(c2X, c2X + c2W, itemBottom + 1.45, C.inkDottedRule, 0.2, [0.5, 0.75]);
      y2 = itemBottom + 4.35;
    } else {
      y2 = itemBottom + 1.0;
    }
  });

  // ACADEMIC LEARNING anchored cleanly at the bottom of Column 2 (matching website screenshot)
  const subColGap = 3.2;
  const subColW = (c2W - subColGap) / 2;
  const learningPairs: Array<[string, string | null]> = [];
  for (let i = 0; i < resumeContent.academicLearningTopics.length; i += 2) {
    learningPairs.push([
      resumeContent.academicLearningTopics[i],
      resumeContent.academicLearningTopics[i + 1] ?? null,
    ]);
  }
  const learningRowsHeight = learningPairs.reduce((acc, [left, right], ri) => {
    const lLines = measurer.splitText(left, subColW - 2.6, 6.95, 'normal', 'serif');
    const rLines = right ? measurer.splitText(right, subColW - 2.6, 6.95, 'normal', 'serif') : [];
    const maxL = Math.max(lLines.length, rLines.length, 1);
    return acc + maxL * ((6.95 / MM_TO_PT) * 1.28) + (ri < learningPairs.length - 1 ? 1.2 : 0);
  }, 0);

  const learningSectionTotalH = 12.2 + learningRowsHeight;
  let y2Learn = Math.max(y2 + 6.0, gridBottom - learningSectionTotalH + 2.0);

  pushHorizontalRule(c2X, c2X + c2W, y2Learn, C.inkSubtleRule, 0.22);
  y2Learn += 2.8;
  y2Learn = pushSectionHeading(
    headings.learningEyebrow,
    headings.learningHeading,
    c2X,
    y2Learn,
    c2W,
    true
  );
  y2Learn += 2.0;

  learningPairs.forEach(([left, right], ri) => {
    pushBulletSquare(c2X, y2Learn, 6.95);
    const lLines = measurer.splitText(left, subColW - 2.6, 6.95, 'normal', 'serif');
    const lH = pushText(lLines, c2X + 2.6, y2Learn, 6.95, 'normal', C.inkBody, {
      lineHeightFactor: 1.28,
    });

    let rH = 0;
    if (right) {
      const rx = c2X + subColW + subColGap;
      pushBulletSquare(rx, y2Learn, 6.95);
      const rLines = measurer.splitText(right, subColW - 2.6, 6.95, 'normal', 'serif');
      rH = pushText(rLines, rx + 2.6, y2Learn, 6.95, 'normal', C.inkBody, {
        lineHeightFactor: 1.28,
      });
    }

    y2Learn += Math.max(lH, rH) + (ri < learningPairs.length - 1 ? 1.2 : 0);
  });

  // ══════════════════════════════════════════════════════════════════════════
  // COLUMN 3: Right Editorial Side Rail
  // ══════════════════════════════════════════════════════════════════════════
  const c3LineH = 1.3;
  const col3QuoteHeight = () => {
    const qLines = measurer.splitText(copy.quoteText, c3W, 7.05, 'italic', 'serif');
    return 10.2 + qLines.length * ((7.05 / MM_TO_PT) * 1.35);
  };

  let y3 = gridTop;

  // RESUME & CHANNELS
  y3 = pushSectionHeading(
    headings.channelsEyebrow,
    headings.channelsHeading,
    c3X,
    y3,
    c3W,
    false
  );
  y3 += 1.4;
  y3 += pushText(copy.portfolioSectionsNav, c3X, y3, 7.0, 'bold', C.inkPrimary, {
    lineHeightFactor: 1.22,
  });
  pushHorizontalRule(c3X, c3X + c3W, y3 - 0.9, C.inkDottedRule, 0.2, [0.5, 0.75]);
  y3 += 2.2;

  const pushInlinePair = (
    labelA: string,
    valA: string,
    boldValA: boolean,
    labelB: string,
    valB: string,
    boldValB: boolean
  ) => {
    const pt = 6.75;
    const labelAW = measurer.measureWidth(`${labelA} `, pt, 'bold', 'serif');
    const valAW = measurer.measureWidth(valA, pt, boldValA ? 'bold' : 'normal', 'serif');
    pushText(labelA, c3X, y3, pt, 'bold', C.inkPrimary);
    pushText(valA, c3X + labelAW, y3, pt, boldValA ? 'bold' : 'normal', boldValA ? C.inkPrimary : '#262626');

    const secondX = c3X + labelAW + valAW + 4.4;
    const labelBW = measurer.measureWidth(`${labelB} `, pt, 'bold', 'serif');
    pushText(labelB, secondX, y3, pt, 'bold', C.inkPrimary);
    pushText(valB, secondX + labelBW, y3, pt, boldValB ? 'bold' : 'normal', boldValB ? C.inkPrimary : '#262626');
    y3 += (pt / MM_TO_PT) * c3LineH + 0.55;
  };

  y3 += pushInlineParagraph(
    [
      { text: copy.emailLabel.toUpperCase(), fontStyle: 'bold', color: C.inkPrimary },
      { text: ` ${copy.emailValue}`, fontStyle: 'normal', color: '#262626' },
    ],
    c3X,
    y3,
    c3W,
    6.75,
    '#262626',
    c3LineH
  );
  y3 += 0.55;
  pushInlinePair(
    copy.phoneLabel.toUpperCase(),
    copy.phoneValue,
    false,
    copy.locationLabel.toUpperCase(),
    copy.locationValue,
    false
  );
  pushInlinePair(
    copy.githubLabel.toUpperCase(),
    copy.githubHandle,
    true,
    copy.linkedinLabel.toUpperCase(),
    copy.linkedinValue,
    true
  );

  // Spacer helper for balanced Column 3 rhythm
  const gapAfterChannels = 3.2;

  // STATS / BY THE NUMBERS
  y3 += gapAfterChannels;
  pushHorizontalRule(c3X, c3X + c3W, y3, C.inkSubtleRule, 0.22);
  y3 += 3.0;
  y3 = pushSectionHeading(
    headings.statsEyebrow,
    headings.statsHeading,
    c3X,
    y3,
    c3W,
    false
  );
  y3 += 1.4;
  resumeContent.editorialStats.forEach((stat, idx) => {
    y3 += pushText(stat, c3X, y3, 7.15, 'bold', '#151515', { lineHeightFactor: 1.24 });
    if (idx < resumeContent.editorialStats.length - 1) y3 += 0.35;
  });

  // TECHNICAL SKILLS
  y3 += 2.6;
  pushHorizontalRule(c3X, c3X + c3W, y3, C.inkSubtleRule, 0.22);
  y3 += 3.0;
  y3 = pushSectionHeading(
    headings.skillsEyebrow,
    headings.skillsHeading,
    c3X,
    y3,
    c3W,
    false
  );
  y3 += 1.4;
  resumeContent.technicalSkillGroups.forEach((group, idx) => {
    y3 += pushInlineParagraph(
      [
        { text: `${group.label.toUpperCase()}:`, fontStyle: 'bold', color: C.inkPrimary },
        { text: ` ${group.items}`, fontStyle: 'normal', color: '#262626' },
      ],
      c3X,
      y3,
      c3W,
      7.05,
      '#262626',
      1.3
    );
    if (idx < resumeContent.technicalSkillGroups.length - 1) y3 += 0.65;
  });

  // STRENGTHS & INTERESTS
  y3 += 2.8;
  pushHorizontalRule(c3X, c3X + c3W, y3, C.inkSubtleRule, 0.22);
  y3 += 3.0;
  y3 = pushSectionHeading(
    headings.traitsEyebrow,
    headings.traitsHeading,
    c3X,
    y3,
    c3W,
    false
  );
  y3 += 1.4;

  const traitGroups = [
    { label: copy.softSkillsLabel.toUpperCase(), text: resumeContent.softSkills.join(' · ') },
    { label: copy.strengthsLabel.toUpperCase(), text: resumeContent.strengths.join(' · ') },
    { label: copy.interestsLabel.toUpperCase(), text: resumeContent.interests.join(' · ') },
    { label: copy.hobbiesLabel.toUpperCase(), text: resumeContent.hobbies.join(' · ') },
  ];
  traitGroups.forEach((tg, idx) => {
    y3 += pushInlineParagraph(
      [
        { text: tg.label, fontStyle: 'bold', color: C.inkPrimary },
        { text: ` ${tg.text}`, fontStyle: 'normal', color: C.inkBody },
      ],
      c3X,
      y3,
      c3W,
      6.75,
      C.inkBody,
      1.28
    );
    if (idx < traitGroups.length - 1) y3 += 0.9;
  });

  // QUOTE / LEARNING PHILOSOPHY anchored cleanly at bottom of Column 3
  let y3Quote = Math.max(y3 + 2.6, gridBottom - col3QuoteHeight());
  pushHorizontalRule(c3X, c3X + c3W, y3Quote, C.inkSubtleRule, 0.22);
  y3Quote += 3.0;
  y3Quote = pushSectionHeading(
    headings.quoteEyebrow,
    headings.quoteHeading,
    c3X,
    y3Quote,
    c3W,
    false
  );
  pushHorizontalRule(c3X, c3X + c3W, y3Quote - 0.5, C.inkSubtleRule, 0.2);
  y3Quote += 2.2;
  const quoteLines = measurer.splitText(
    copy.quoteText,
    c3W,
    7.05,
    'italic',
    'serif'
  );
  pushText(quoteLines, c3X, y3Quote, 7.05, 'italic', C.inkStrongRule, {
    lineHeightFactor: 1.35,
  });

  return {
    widthMm: W,
    heightMm: H,
    sansFontName,
    serifFontName,
    primitives,
  };
}
