import {
  getWebsitePortfolioSlides,
  type WebsitePortfolioSlideData,
  type WebsitePortfolioSlidesSnapshot,
} from '../data/websitePortfolioSlides';

// Exact canonical stage matching PortfolioPdfView.tsx (960 x 540 => 10 x 5.625 in @ 96 dpi)
export const SLIDE_W_IN = 10.0;
export const SLIDE_H_IN = 5.625;
export const STAGE_W_PX = 960;
export const STAGE_H_PX = 540;
export const PX_PER_IN = 96;
export const PT_PER_PX = 72 / 96; // 0.75 pt per px

const px = (v: number) => v / PX_PER_IN;
const pt = (fontPx: number) => Number((fontPx * PT_PER_PX).toFixed(2));

// Exact website Portfolio Section OLED color palette (from PortfolioPdfView.tsx)
export const WEBSITE_SLIDE_COLORS = {
  bgTeal: '#081C1D',
  bgPinkBlend: '#2B1D2B',
  redHeading: '#FF3B30',
  lime: '#C8FF00',
  pink: '#EC4186',
  white: '#FFFFFF',
  whiteSoft: '#E3E7E7', // ~rgba(255,255,255,0.88) composited on #081C1D
  whiteMuted: '#CFD6D6', // ~rgba(255,255,255,0.80) composited on #081C1D
  ruleStrong: '#445354', // ~rgba(255,255,255,0.25) composited on #081C1D
  ruleSubtle: '#394849', // ~rgba(255,255,255,0.20) composited on #081C1D
} as const;

export type WebsiteSlideFont = 'Road Rage' | 'Kalam';

export interface SlideTextRun {
  text: string;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  fontSizePt?: number;
  breakLine?: boolean;
}

export type SlidePrimitive =
  | {
      kind: 'rect';
      x: number;
      y: number;
      w: number;
      h: number;
      rx?: number;
      fill?: string;
      stroke?: string;
      strokeWidthPt?: number;
    }
  | {
      kind: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      color: string;
      widthPt: number;
    }
  | {
      kind: 'image';
      x: number;
      y: number;
      w: number;
      h: number;
      src: string;
      opacity?: number;
      alt?: string;
    }
  | {
      kind: 'text';
      x: number;
      y: number;
      w: number;
      h: number;
      text?: string;
      runs?: SlideTextRun[];
      fontFace: WebsiteSlideFont;
      fontSizePt: number;
      bold?: boolean;
      italic?: boolean;
      color: string;
      align?: 'left' | 'center' | 'right';
      valign?: 'top' | 'middle' | 'bottom';
      lineSpacingMultiple?: number;
      charSpacingPt?: number;
    };

export interface PortfolioSlideScene {
  slideNumber: number;
  title: string;
  widthIn: number;
  heightIn: number;
  backgroundHex: string;
  backgroundDataUrl?: string | null;
  primitives: SlidePrimitive[];
}

export const TOTAL_WEBSITE_SLIDES = 13;

// Stage inner padding matching PortfolioPdfView.tsx (`px-11 py-8` => 44px X, 32px Y)
const PAD_X = 44;
const PAD_Y = 32;
const INNER_W = STAGE_W_PX - PAD_X * 2; // 872px
const HEADING_LINE_Y = 92; // Under SlideHeading border-b pb-3

function addWatermarkAndChrome(
  out: SlidePrimitive[],
  watermarkDataUrl: string | null
) {
  // Subtle top anti-reflective glass hairline matching PortfolioPdfView.tsx
  out.push({
    kind: 'line',
    x1: 0,
    y1: px(0.5),
    x2: SLIDE_W_IN,
    y2: px(0.5),
    color: '#5B6A6B',
    widthPt: 0.75,
  });

  // Fixed upper-right portal logo watermark matching PortfolioPdfView.tsx (`top-5 right-6 h-12 w-12 opacity-55`)
  if (watermarkDataUrl) {
    out.push({
      kind: 'image',
      x: px(STAGE_W_PX - 24 - 48),
      y: px(20),
      w: px(48),
      h: px(48),
      src: watermarkDataUrl,
      opacity: 0.55,
      alt: '',
    });
  }
}

function addSlideHeading(out: SlidePrimitive[], heading: string) {
  out.push({
    kind: 'text',
    x: px(PAD_X),
    y: px(PAD_Y),
    w: px(INNER_W - 56), // pr-14 clearing watermark
    h: px(46),
    text: heading,
    fontFace: 'Road Rage',
    fontSizePt: pt(36), // 2.25rem
    color: WEBSITE_SLIDE_COLORS.redHeading,
    valign: 'middle',
    charSpacingPt: 0.8,
  });
  out.push({
    kind: 'line',
    x1: px(PAD_X),
    y1: px(HEADING_LINE_Y),
    x2: px(PAD_X + INNER_W),
    y2: px(HEADING_LINE_Y),
    color: WEBSITE_SLIDE_COLORS.ruleStrong,
    widthPt: 0.9,
  });
}

function hRule(out: SlidePrimitive[], xPx: number, yPx: number, wPx: number, subtle = false) {
  out.push({
    kind: 'line',
    x1: px(xPx),
    y1: px(yPx),
    x2: px(xPx + wPx),
    y2: px(yPx),
    color: subtle ? WEBSITE_SLIDE_COLORS.ruleSubtle : WEBSITE_SLIDE_COLORS.ruleStrong,
    widthPt: 0.8,
  });
}

function vRule(out: SlidePrimitive[], xPx: number, yPx: number, hPx: number) {
  out.push({
    kind: 'line',
    x1: px(xPx),
    y1: px(yPx),
    x2: px(xPx),
    y2: px(yPx + hPx),
    color: WEBSITE_SLIDE_COLORS.ruleStrong,
    widthPt: 0.8,
  });
}

function addText(
  out: SlidePrimitive[],
  xPx: number,
  yPx: number,
  wPx: number,
  hPx: number,
  text: string,
  opts: {
    fontFace?: WebsiteSlideFont;
    fontPx: number;
    color: string;
    bold?: boolean;
    italic?: boolean;
    align?: 'left' | 'center' | 'right';
    valign?: 'top' | 'middle' | 'bottom';
    lineSpacingMultiple?: number;
    charSpacingPt?: number;
  }
) {
  out.push({
    kind: 'text',
    x: px(xPx),
    y: px(yPx),
    w: px(wPx),
    h: px(hPx),
    text,
    fontFace: opts.fontFace ?? 'Kalam',
    fontSizePt: pt(opts.fontPx),
    color: opts.color,
    bold: opts.bold,
    italic: opts.italic,
    align: opts.align ?? 'left',
    valign: opts.valign ?? 'top',
    lineSpacingMultiple: opts.lineSpacingMultiple ?? 1.25,
    charSpacingPt: opts.charSpacingPt,
  });
}

function addRuns(
  out: SlidePrimitive[],
  xPx: number,
  yPx: number,
  wPx: number,
  hPx: number,
  runs: SlideTextRun[],
  opts: {
    fontFace?: WebsiteSlideFont;
    fontPx: number;
    color?: string;
    bold?: boolean;
    valign?: 'top' | 'middle' | 'bottom';
    lineSpacingMultiple?: number;
  }
) {
  out.push({
    kind: 'text',
    x: px(xPx),
    y: px(yPx),
    w: px(wPx),
    h: px(hPx),
    runs,
    fontFace: opts.fontFace ?? 'Kalam',
    fontSizePt: pt(opts.fontPx),
    color: opts.color ?? WEBSITE_SLIDE_COLORS.white,
    bold: opts.bold,
    valign: opts.valign ?? 'top',
    lineSpacingMultiple: opts.lineSpacingMultiple ?? 1.25,
  });
}

function buildSingleWebsiteSlide(
  slideData: WebsitePortfolioSlideData,
  index: number,
  watermarkDataUrl: string | null,
  backgroundDataUrl: string | null
): PortfolioSlideScene {
  const C = WEBSITE_SLIDE_COLORS;
  const out: SlidePrimitive[] = [];
  addWatermarkAndChrome(out, watermarkDataUrl);

  const slideTitle = slideData.slideTitle;

  switch (slideData.kind) {
    // ── SLIDE 01: Cover ("Resume") ──
    case 'cover': {
      addText(
        out,
        PAD_X + 8,
        118,
        INNER_W - 64,
        28,
        slideData.eyebrow.toUpperCase(),
        { fontPx: 16.8, bold: true, color: C.lime, charSpacingPt: 1.8 }
      );
      addText(out, PAD_X + 8, 156, INNER_W - 16, 86, slideData.heading, {
        fontFace: 'Road Rage',
        fontPx: 70,
        color: C.redHeading,
        valign: 'middle',
        charSpacingPt: 1.0,
      });
      hRule(out, PAD_X + 8, 266, INNER_W - 16);
      addText(out, PAD_X + 8, 290, INNER_W - 16, 48, slideData.name, {
        fontPx: 36,
        bold: true,
        color: C.white,
        valign: 'middle',
      });
      addText(out, PAD_X + 8, 344, INNER_W - 16, 32, slideData.college, {
        fontPx: 21.6,
        color: C.whiteSoft,
        valign: 'middle',
      });
      addText(out, PAD_X + 8, 396, INNER_W - 16, 28, slideData.meta, {
        fontPx: 16.8,
        bold: true,
        color: C.lime,
        charSpacingPt: 0.4,
      });
      break;
    }

    // ── SLIDE 02: About Me ──
    case 'about': {
      addSlideHeading(out, slideData.heading);
      const leftW = 492;
      const divX = PAD_X + leftW + 24;
      const rightX = divX + 32;
      const rightW = PAD_X + INNER_W - rightX;

      slideData.paragraphs.forEach((paragraph, pIdx) => {
        addText(out, PAD_X, pIdx === 0 ? 196 : 292, leftW, 74, paragraph, {
          fontPx: 21.1,
          color: pIdx === 0 ? C.white : C.whiteSoft,
          lineSpacingMultiple: 1.4,
        });
      });

      vRule(out, divX, 124, 376);

      addText(out, rightX, 146, rightW, 28, slideData.detailsHeading.toUpperCase(), {
        fontPx: 18.4,
        bold: true,
        color: C.lime,
        charSpacingPt: 1.4,
      });

      let dy = 192;
      slideData.details.forEach((d) => {
        const valH = d.value.length > 26 ? 44 : 26;
        addText(out, rightX, dy, rightW, 18, d.label, {
          fontPx: 14,
          color: C.whiteSoft,
        });
        addText(out, rightX, dy + 20, rightW, valH, d.value, {
          fontPx: 17.3,
          bold: true,
          color: d.highlight ? C.lime : C.white,
          lineSpacingMultiple: 1.18,
        });
        dy += 20 + valH + 14;
      });
      break;
    }

    // ── SLIDE 03: Career Objective ──
    case 'objective': {
      addSlideHeading(out, slideData.heading);
      addText(out, PAD_X, 186, INNER_W, 104, slideData.primaryText, {
        fontPx: 29.6,
        color: C.white,
        lineSpacingMultiple: 1.38,
      });
      hRule(out, PAD_X, 306, INNER_W);
      addText(out, PAD_X, 336, INNER_W, 66, slideData.secondaryText, {
        fontPx: 21.6,
        color: C.whiteSoft,
        lineSpacingMultiple: 1.4,
      });
      break;
    }

    // ── SLIDE 04: Educational Qualification ──
    case 'education': {
      addSlideHeading(out, slideData.heading);
      const colW = (INNER_W - 64) / 2;
      const divX = PAD_X + colW + 32;
      const rightX = divX + 32;

      addText(out, PAD_X, 122, colW, 32, slideData.ugHeading, {
        fontPx: 23.2,
        bold: true,
        color: C.lime,
      });
      let uy = 174;
      slideData.ugItems.forEach((item) => {
        const vh = item.value.length > 26 ? 48 : 28;
        addText(out, PAD_X, uy, colW, 20, item.label, {
          fontPx: 15.2,
          color: C.whiteSoft,
        });
        addText(out, PAD_X, uy + 22, colW, vh, item.value, {
          fontPx: 18.4,
          bold: true,
          color: item.highlight ? C.lime : C.white,
          lineSpacingMultiple: 1.2,
        });
        uy += 22 + vh + 20;
      });

      vRule(out, divX, 122, 376);

      addText(out, rightX, 122, colW, 32, slideData.schoolHeading, {
        fontPx: 23.2,
        bold: true,
        color: C.lime,
      });

      slideData.schoolItems.forEach((sItem, sIdx) => {
        const rowY = sIdx === 0 ? 196 : 346;
        if (sIdx > 0) {
          hRule(out, rightX, 318, colW, true);
        }
        addRuns(
          out,
          rightX,
          rowY,
          colW,
          30,
          [
            { text: '•  ', color: C.pink, bold: true },
            { text: `${sItem.label} `, color: C.white, bold: true },
            { text: sItem.score, color: C.lime, bold: true },
          ],
          { fontPx: 18.4 }
        );
        addText(out, rightX + 20, rowY + 36, colW - 20, 56, sItem.school, {
          fontPx: 16.3,
          color: C.whiteSoft,
          lineSpacingMultiple: 1.38,
        });
      });
      break;
    }

    // ── SLIDE 05: Technical Skills ──
    case 'technical-skills': {
      addSlideHeading(out, slideData.heading);
      const colGap = 40;
      const colW = (INNER_W - colGap) / 2;
      const rightX = PAD_X + colW + colGap;

      const [g0, g1, g2, g3] = slideData.groups;
      if (g0) {
        addText(out, PAD_X, 134, colW, 32, g0.heading, {
          fontPx: 22.4,
          bold: true,
          color: C.lime,
        });
        addText(
          out,
          PAD_X,
          180,
          colW,
          82,
          g0.items.map((item) => `• ${item}`).join('\n'),
          { fontPx: 18.9, color: C.white, lineSpacingMultiple: 1.52 }
        );
        hRule(out, PAD_X, 294, colW, true);
      }

      if (g1) {
        addText(out, rightX, 134, colW, 32, g1.heading, {
          fontPx: 22.4,
          bold: true,
          color: C.lime,
        });
        addText(
          out,
          rightX,
          178,
          colW,
          96,
          g1.items.map((item) => `• ${item}`).join('\n'),
          { fontPx: 18.9, color: C.white, lineSpacingMultiple: 1.35 }
        );
        hRule(out, rightX, 294, colW, true);
      }

      if (g2) {
        addText(out, PAD_X, 326, colW, 32, g2.heading, {
          fontPx: 22.4,
          bold: true,
          color: C.lime,
        });
        addText(
          out,
          PAD_X,
          372,
          colW,
          82,
          g2.items.map((item) => `• ${item}`).join('\n'),
          { fontPx: 18.9, color: C.white, lineSpacingMultiple: 1.52 }
        );
      }

      if (g3) {
        addText(out, rightX, 326, colW, 32, g3.heading, {
          fontPx: 22.4,
          bold: true,
          color: C.lime,
        });
        addText(
          out,
          rightX,
          372,
          colW,
          104,
          g3.items.map((item) => `• ${item}`).join('\n'),
          { fontPx: 18.4, color: C.white, lineSpacingMultiple: 1.36 }
        );
      }
      break;
    }

    // ── SLIDE 06: Soft Skills ──
    case 'soft-skills': {
      addSlideHeading(out, slideData.heading);
      const colGap = 40;
      const colW = (INNER_W - colGap) / 2;
      const startY = 128;
      const rowH = 92;

      slideData.skills.forEach((skill, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = PAD_X + col * (colW + colGap);
        const y = startY + row * rowH;
        addRuns(
          out,
          x,
          y + 10,
          colW,
          48,
          [
            { text: '•   ', color: C.pink, bold: true },
            { text: skill, color: C.white },
          ],
          { fontPx: 21.1, valign: 'middle' }
        );
        hRule(out, x, y + 72, colW, true);
      });
      break;
    }

    // ── SLIDE 07: Areas of Interest ──
    case 'interests': {
      addSlideHeading(out, slideData.heading);
      const colGap = 40;
      const colW = (INNER_W - colGap) / 2;
      const startY = 128;
      const rowH = 92;

      slideData.areas.forEach((area, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = PAD_X + col * (colW + colGap);
        const y = startY + row * rowH;
        addRuns(
          out,
          x,
          y + 10,
          colW,
          48,
          [
            { text: `${area.number}    `, color: C.lime, bold: true },
            { text: area.label, color: C.white },
          ],
          { fontPx: 21.1, valign: 'middle' }
        );
        hRule(out, x, y + 72, colW, true);
      });
      break;
    }

    // ── SLIDE 08: Academic Learning ──
    case 'academic': {
      addSlideHeading(out, slideData.heading);
      const colGap = 24;
      const colW = (INNER_W - colGap * 3) / 4;
      slideData.subjects.forEach((subj, idx) => {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        const x = PAD_X + col * (colW + colGap);
        const y = 148 + row * 112;
        addRuns(
          out,
          x,
          y,
          colW,
          62,
          [
            { text: '•  ', color: C.pink, bold: true },
            { text: subj, color: C.white },
          ],
          { fontPx: 17.3, lineSpacingMultiple: 1.24 }
        );
        hRule(out, x, y + 76, colW, true);
      });

      hRule(out, PAD_X, 398, INNER_W);
      addText(out, PAD_X, 416, INNER_W, 24, slideData.goalHeading.toUpperCase(), {
        fontPx: 16,
        bold: true,
        color: C.lime,
        charSpacingPt: 1.4,
      });
      addText(out, PAD_X, 444, INNER_W, 64, slideData.goalText, {
        fontPx: 19.5,
        color: C.whiteSoft,
        lineSpacingMultiple: 1.32,
      });
      break;
    }

    // ── SLIDE 09: Certifications & Technical Courses ──
    case 'certs-part1': {
      addSlideHeading(out, slideData.heading);
      const leftW = 342;
      const divX = PAD_X + leftW + 24;
      const rightX = divX + 32;
      const rightW = PAD_X + INNER_W - rightX;

      addText(out, PAD_X, 152, leftW, 30, slideData.nptel.heading, {
        fontPx: 20.8,
        bold: true,
        color: C.lime,
      });
      addText(
        out,
        PAD_X,
        194,
        leftW,
        44,
        slideData.nptel.items.map((item) => `• ${item}`).join('\n'),
        { fontPx: 17.6, color: C.white, lineSpacingMultiple: 1.28 }
      );

      hRule(out, PAD_X, 276, leftW, true);

      addText(out, PAD_X, 304, leftW, 30, slideData.ibm.heading, {
        fontPx: 20.8,
        bold: true,
        color: C.lime,
      });
      addText(
        out,
        PAD_X,
        346,
        leftW,
        74,
        slideData.ibm.items.map((item) => `• ${item}`).join('\n'),
        { fontPx: 17.6, color: C.white, lineSpacingMultiple: 1.45 }
      );

      vRule(out, divX, 124, 376);

      addText(out, rightX, 134, rightW, 30, slideData.matlab.heading, {
        fontPx: 20.8,
        bold: true,
        color: C.lime,
      });
      const mColGap = 24;
      const mColW = (rightW - mColGap) / 2;
      slideData.matlab.items.forEach((course, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = rightX + col * (mColW + mColGap);
        const y = 184 + row * 50;
        addText(out, x, y, mColW, 46, `• ${course}`, {
          fontPx: 15.6,
          color: C.white,
          lineSpacingMultiple: 1.18,
        });
      });
      break;
    }

    // ── SLIDE 10: Technical Courses & Data Specializations ──
    case 'certs-part2': {
      addSlideHeading(out, slideData.heading);
      const gap = 28;
      const colW = (INNER_W - gap * 2) / 3;
      const c1X = PAD_X;
      const d1X = c1X + colW + gap / 2;
      const c2X = c1X + colW + gap;
      const d2X = c2X + colW + gap / 2;
      const c3X = c2X + colW + gap;

      // Col 1: Infosys
      addText(out, c1X, 120, colW, 42, slideData.infosys.heading, {
        fontPx: 18.2,
        bold: true,
        color: C.lime,
        lineSpacingMultiple: 1.15,
      });
      addText(
        out,
        c1X,
        174,
        colW,
        326,
        slideData.infosys.items.map((item) => `• ${item}`).join('\n\n'),
        { fontPx: 14.5, color: C.white, lineSpacingMultiple: 1.12 }
      );

      vRule(out, d1X, 120, 380);

      // Col 2: Databases & Systems + Cybersecurity
      addText(out, c2X, 120, colW, 30, slideData.databases.heading, {
        fontPx: 18.2,
        bold: true,
        color: C.lime,
      });
      addText(
        out,
        c2X,
        158,
        colW,
        240,
        slideData.databases.items.map((item) => `• ${item}`).join('\n\n'),
        { fontPx: 13.8, color: C.white, lineSpacingMultiple: 1.12 }
      );

      hRule(out, c2X, 412, colW, true);
      addText(out, c2X, 424, colW, 26, slideData.cybersecurity.heading, {
        fontPx: 18.2,
        bold: true,
        color: C.lime,
      });
      addText(
        out,
        c2X,
        454,
        colW,
        48,
        slideData.cybersecurity.items.map((item) => `• ${item}`).join('\n'),
        { fontPx: 14.2, color: C.whiteSoft, lineSpacingMultiple: 1.2 }
      );

      vRule(out, d2X, 120, 380);

      // Col 3: Data Analysis (MathWorks)
      addText(out, c3X, 120, colW, 42, slideData.dataAnalysis.heading, {
        fontPx: 18.2,
        bold: true,
        color: C.lime,
        lineSpacingMultiple: 1.15,
      });
      addText(
        out,
        c3X,
        178,
        colW,
        300,
        slideData.dataAnalysis.items.map((item) => `• ${item}`).join('\n\n'),
        { fontPx: 15.2, color: C.white, lineSpacingMultiple: 1.25 }
      );
      break;
    }

    // ── SLIDE 11: Achievements & Participation ──
    case 'achievements': {
      addSlideHeading(out, slideData.heading);
      const colGap = 40;
      const colW = (INNER_W - colGap) / 2;

      slideData.items.forEach((item, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = PAD_X + col * (colW + colGap);
        const y = 134 + row * 124;

        addText(out, x, y, colW, 28, `• ${item.heading}`, {
          fontPx: 18.8,
          bold: true,
          color: C.lime,
        });
        addText(out, x, y + 32, colW, 56, item.detail, {
          fontPx: 17.2,
          color: C.whiteSoft,
          lineSpacingMultiple: 1.28,
        });
        if (row < 2) {
          hRule(out, x, y + 98, colW, true);
        }
      });
      break;
    }

    // ── SLIDE 12: Strengths & Hobbies ──
    case 'strengths-hobbies': {
      addSlideHeading(out, slideData.heading);
      const colW = (INNER_W - 64) / 2;
      const divX = PAD_X + colW + 32;
      const rightX = divX + 32;

      addText(out, PAD_X, 128, colW, 32, slideData.strengthsHeading, {
        fontPx: 23.2,
        bold: true,
        color: C.lime,
      });
      addText(
        out,
        PAD_X,
        184,
        colW,
        300,
        slideData.strengths.map((item) => `• ${item}`).join('\n'),
        { fontPx: 19.8, color: C.white, lineSpacingMultiple: 1.72 }
      );

      vRule(out, divX, 128, 368);

      addText(out, rightX, 128, colW, 32, slideData.hobbiesHeading, {
        fontPx: 23.2,
        bold: true,
        color: C.lime,
      });
      addText(
        out,
        rightX,
        184,
        colW,
        300,
        slideData.hobbies.map((item) => `• ${item}`).join('\n'),
        { fontPx: 19.8, color: C.white, lineSpacingMultiple: 1.9 }
      );
      break;
    }

    // ── SLIDE 13: Thank You! ──
    case 'closing':
    default: {
      const leftW = 492;
      const divX = PAD_X + leftW + 24;
      const rightX = divX + 32;
      const rightW = PAD_X + INNER_W - rightX;

      addText(out, PAD_X + 8, 166, leftW - 8, 86, slideData.heading, {
        fontFace: 'Road Rage',
        fontPx: 70,
        color: C.redHeading,
        valign: 'middle',
        charSpacingPt: 1.0,
      });
      hRule(out, PAD_X + 8, 266, leftW - 8);
      addText(out, PAD_X + 8, 288, leftW - 8, 44, slideData.name, {
        fontPx: 32,
        bold: true,
        color: C.white,
        valign: 'middle',
      });
      addText(out, PAD_X + 8, 340, leftW - 8, 52, slideData.degreeLine, {
        fontPx: 18,
        color: C.whiteSoft,
        lineSpacingMultiple: 1.32,
      });

      vRule(out, divX, 118, 326);

      addText(out, rightX, 122, rightW, 28, slideData.contactHeading.toUpperCase(), {
        fontPx: 18.8,
        bold: true,
        color: C.lime,
        charSpacingPt: 1.6,
      });

      addText(out, rightX, 166, rightW, 18, slideData.emailLabel, {
        fontPx: 14,
        color: C.whiteSoft,
      });
      addText(out, rightX, 186, rightW, 26, slideData.emailValue, {
        fontPx: 16.3,
        bold: true,
        color: C.white,
      });

      addText(out, rightX, 224, rightW, 18, slideData.mobileLabel, {
        fontPx: 14,
        color: C.whiteSoft,
      });
      addText(out, rightX, 244, rightW, 26, slideData.mobileValue, {
        fontPx: 16.3,
        bold: true,
        color: C.white,
      });

      addText(out, rightX, 282, rightW, 18, slideData.locationLabel, {
        fontPx: 14,
        color: C.whiteSoft,
      });
      addText(out, rightX, 302, rightW, 26, slideData.locationValue, {
        fontPx: 16.3,
        bold: true,
        color: C.white,
      });

      hRule(out, rightX, 342, rightW, true);

      addText(out, rightX, 358, 130, 16, slideData.githubLabel, {
        fontPx: 12,
        color: C.whiteMuted,
      });
      addText(out, rightX, 376, 145, 24, slideData.githubValue, {
        fontPx: 16.3,
        bold: true,
        color: C.white,
      });

      addText(out, rightX + 150, 358, 160, 16, slideData.linkedinLabel, {
        fontPx: 12,
        color: C.whiteMuted,
      });
      addText(out, rightX + 150, 376, 165, 24, slideData.linkedinValue, {
        fontPx: 16.3,
        bold: true,
        color: C.white,
      });
      break;
    }
  }

  return {
    slideNumber: index + 1,
    title: slideTitle,
    widthIn: SLIDE_W_IN,
    heightIn: SLIDE_H_IN,
    backgroundHex: C.bgTeal,
    backgroundDataUrl,
    primitives: out,
  };
}

export function buildWebsitePortfolioSlideScenes(
  watermarkDataUrl: string | null = null,
  backgroundDataUrl: string | null = null,
  snapshot: WebsitePortfolioSlidesSnapshot = getWebsitePortfolioSlides()
): PortfolioSlideScene[] {
  return snapshot.slides.slice(0, TOTAL_WEBSITE_SLIDES).map((slideData, idx) =>
    buildSingleWebsiteSlide(slideData, idx, watermarkDataUrl, backgroundDataUrl)
  );
}
