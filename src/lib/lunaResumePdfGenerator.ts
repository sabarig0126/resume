import type { jsPDF as JsPdfType } from 'jspdf';
import {
  captureLiveWebsiteResumeContent,
  PORTFOLIO_APP_LOGO_PNG,
  type WebsiteResumeContent,
} from '../data/websiteResumeContent';
import { formatIstTimestamp } from './lunaDocumentData';
import {
  loadLunaPdfFontBundle,
  loadResumePdfSerifFontBundle,
  registerLunaFontsOnDoc,
  registerSerifFontsOnDoc,
  type LunaFontBundle,
  type LunaFontStyle,
} from './lunaPdfFonts';
import {
  buildWebsiteResumeScene,
  RESUME_PAGE_HEIGHT_MM,
  RESUME_PAGE_WIDTH_MM,
  type ResumeFontRole,
  type ResumeScene,
  type TextMeasurer,
} from './lunaResumeLayout';

export interface GeneratedPdfResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  sizeBytes: number;
  exportedAtIst: string;
  scene: ResumeScene;
}

export interface GenerateWebsiteResumePdfOptions {
  fontBundle?: LunaFontBundle | null;
  serifFontBundle?: LunaFontBundle | null;
  portalLogoDataUrl?: string | null;
  logoCardIsPrecomposed?: boolean;
  resumeContent?: WebsiteResumeContent;
  logoSrc?: string;
}

const PDF_FILENAME = 'Sabarivasan_G_Resume.pdf';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

/**
 * Loads the official website portfolio logo (freshly uncached) and composites it
 * onto the exact rounded dark teal-to-pink gradient card used in ResumeView.tsx.
 */
export async function loadWebsiteResumeLogoCard(
  logoSrc: string = PORTFOLIO_APP_LOGO_PNG
): Promise<{
  dataUrl: string | null;
  precomposed: boolean;
}> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return { dataUrl: null, precomposed: false };
  }

  try {
    const res = await fetch(logoSrc || PORTFOLIO_APP_LOGO_PNG, { cache: 'no-store' });
    if (!res.ok) return { dataUrl: null, precomposed: false };
    const blob = await res.blob();
    const rawDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(new Error('Failed to read portfolio logo'));
      reader.readAsDataURL(blob);
    });
    if (!rawDataUrl) return { dataUrl: null, precomposed: false };

    const composited = await new Promise<{ dataUrl: string; precomposed: boolean }>((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const size = 256;
          const radius = 28;
          const pad = 28;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ dataUrl: rawDataUrl, precomposed: false });
            return;
          }

          // Rounded card clip matching rounded-xl border border-[#1A1A1A]/35
          ctx.fillStyle = '#F5F2EB';
          ctx.fillRect(0, 0, size, size);

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(radius, 1);
          ctx.lineTo(size - radius, 1);
          ctx.quadraticCurveTo(size - 1, 1, size - 1, radius);
          ctx.lineTo(size - 1, size - radius);
          ctx.quadraticCurveTo(size - 1, size - 1, size - radius, size - 1);
          ctx.lineTo(radius, size - 1);
          ctx.quadraticCurveTo(1, size - 1, 1, size - radius);
          ctx.lineTo(1, radius);
          ctx.quadraticCurveTo(1, 1, radius, 1);
          ctx.closePath();

          const grad = ctx.createLinearGradient(0, 0, size, size);
          grad.addColorStop(0, '#081C1D');
          grad.addColorStop(0.55, '#081C1D');
          grad.addColorStop(1, '#4C273A');
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.clip();

          // Soft top specular highlight
          const topGlow = ctx.createRadialGradient(size * 0.25, size * 0.12, 8, size * 0.25, size * 0.12, size * 0.65);
          topGlow.addColorStop(0, 'rgba(255,255,255,0.16)');
          topGlow.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = topGlow;
          ctx.fillRect(0, 0, size, size);

          // Draw portfolio logo with soft neon-lime drop shadow matching website figure
          ctx.shadowColor = 'rgba(200, 255, 0, 0.45)';
          ctx.shadowBlur = 16;
          const avail = size - pad * 2;
          const ratio = Math.min(avail / (img.naturalWidth || avail), avail / (img.naturalHeight || avail));
          const drawW = (img.naturalWidth || avail) * ratio;
          const drawH = (img.naturalHeight || avail) * ratio;
          ctx.drawImage(img, (size - drawW) / 2, (size - drawH) / 2, drawW, drawH);
          ctx.restore();

          // Crisp border stroke
          ctx.beginPath();
          ctx.moveTo(radius, 1.5);
          ctx.lineTo(size - radius, 1.5);
          ctx.quadraticCurveTo(size - 1.5, 1.5, size - 1.5, radius);
          ctx.lineTo(size - 1.5, size - radius);
          ctx.quadraticCurveTo(size - 1.5, size - 1.5, size - radius, size - 1.5);
          ctx.lineTo(radius, size - 1.5);
          ctx.quadraticCurveTo(1.5, size - 1.5, 1.5, size - radius);
          ctx.lineTo(1.5, radius);
          ctx.quadraticCurveTo(1.5, 1.5, radius, 1.5);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(26, 26, 26, 0.45)';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          resolve({ dataUrl: canvas.toDataURL('image/png'), precomposed: true });
        } catch {
          resolve({ dataUrl: rawDataUrl, precomposed: false });
        }
      };
      img.onerror = () => resolve({ dataUrl: rawDataUrl, precomposed: false });
      img.src = rawDataUrl;
    });

    return composited;
  } catch {
    return { dataUrl: null, precomposed: false };
  }
}

function createJsPdfMeasurer(
  doc: JsPdfType,
  sansFontName: string,
  serifFontName: string
): TextMeasurer {
  const resolveFont = (role?: ResumeFontRole) =>
    role === 'sans' ? sansFontName : serifFontName;

  return {
    splitText(
      text: string,
      maxWidthMm: number,
      fontSizePt: number,
      fontStyle: LunaFontStyle,
      fontRole?: ResumeFontRole
    ) {
      doc.setFont(resolveFont(fontRole), fontStyle);
      doc.setFontSize(fontSizePt);
      const raw = doc.splitTextToSize(String(text || ''), Math.max(4, maxWidthMm));
      return Array.isArray(raw) ? raw.map(String) : [String(raw)];
    },
    measureWidth(
      text: string,
      fontSizePt: number,
      fontStyle: LunaFontStyle,
      fontRole?: ResumeFontRole
    ) {
      doc.setFont(resolveFont(fontRole), fontStyle);
      doc.setFontSize(fontSizePt);
      return doc.getTextWidth(String(text || ''));
    },
  };
}

function renderSceneToJsPdf(doc: JsPdfType, scene: ResumeScene) {
  for (const p of scene.primitives) {
    if (p.kind === 'rect') {
      const hasFill = Boolean(p.fill);
      const hasStroke = Boolean(p.stroke && (p.strokeWidth ?? 0) > 0);
      if (!hasFill && !hasStroke) continue;

      if (hasFill && p.fill) {
        const [r, g, b] = hexToRgb(p.fill);
        doc.setFillColor(r, g, b);
      }
      if (hasStroke && p.stroke) {
        const [r, g, b] = hexToRgb(p.stroke);
        doc.setDrawColor(r, g, b);
        doc.setLineWidth(p.strokeWidth ?? 0.2);
      }

      const mode = hasFill && hasStroke ? 'FD' : hasFill ? 'F' : 'D';
      const applyOpacity = typeof p.opacity === 'number' && p.opacity < 1;
      if (applyOpacity && typeof doc.GState === 'function') {
        doc.saveGraphicsState();
        doc.setGState(doc.GState({ opacity: p.opacity }));
      }
      if (p.rx && p.rx > 0) {
        doc.roundedRect(p.x, p.y, p.w, p.h, p.rx, p.rx, mode);
      } else {
        doc.rect(p.x, p.y, p.w, p.h, mode);
      }
      if (applyOpacity && typeof doc.GState === 'function') {
        doc.restoreGraphicsState();
      }
      continue;
    }

    if (p.kind === 'line') {
      const [r, g, b] = hexToRgb(p.color);
      doc.setDrawColor(r, g, b);
      doc.setLineWidth(p.width);
      if (p.dash && p.dash.length === 2) {
        doc.setLineDashPattern(p.dash, 0);
      } else {
        doc.setLineDashPattern([], 0);
      }
      doc.line(p.x1, p.y1, p.x2, p.y2);
      if (p.dash) {
        doc.setLineDashPattern([], 0);
      }
      continue;
    }

    if (p.kind === 'circle') {
      const [r, g, b] = hexToRgb(p.fill);
      doc.setFillColor(r, g, b);
      doc.circle(p.cx, p.cy, p.r, 'F');
      continue;
    }

    if (p.kind === 'image') {
      try {
        doc.addImage(p.src, 'PNG', p.x, p.y, p.w, p.h);
      } catch {
        // Leave fallback dark box visible if image decode fails
      }
      continue;
    }

    if (p.kind === 'text') {
      const [r, g, b] = hexToRgb(p.color);
      doc.setTextColor(r, g, b);
      doc.setFont(p.fontFamily, p.fontStyle);
      doc.setFontSize(p.fontSizePt);
      const alignOpt = p.align && p.align !== 'left' ? { align: p.align } : undefined;
      p.lines.forEach((line, idx) => {
        const lineY = p.y + idx * p.lineHeightMm;
        doc.text(line, p.x, lineY, alignOpt);
      });
    }
  }
}

export async function generateWebsiteResumePdf(
  options?: GenerateWebsiteResumePdfOptions
): Promise<GeneratedPdfResult> {
  const liveContent = options?.resumeContent ?? captureLiveWebsiteResumeContent();
  const logoSource = options?.logoSrc ?? liveContent.logoSrc;

  const [{ jsPDF }, logoResult, fontBundle, serifFontBundle] = await Promise.all([
    import('jspdf'),
    options && 'portalLogoDataUrl' in options
      ? Promise.resolve({
          dataUrl: options.portalLogoDataUrl ?? null,
          precomposed: Boolean(options.logoCardIsPrecomposed),
        })
      : loadWebsiteResumeLogoCard(logoSource),
    options && 'fontBundle' in options
      ? Promise.resolve(options.fontBundle ?? null)
      : loadLunaPdfFontBundle(),
    options && 'serifFontBundle' in options
      ? Promise.resolve(options.serifFontBundle ?? null)
      : loadResumePdfSerifFontBundle(),
  ]);

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [RESUME_PAGE_WIDTH_MM, RESUME_PAGE_HEIGHT_MM],
    compress: true,
  });

  const authorName = liveContent.copy.linkedinValue || 'Sabarivasan G';
  doc.setProperties({
    title: `${authorName} — Official Newspaper Resume`,
    subject: 'Direct Website Resume PDF Export',
    author: authorName,
    creator: "Sabarivasan's Portfolio Website",
  });

  const sansFontName = registerLunaFontsOnDoc(doc, fontBundle);
  const serifFontName = registerSerifFontsOnDoc(doc, serifFontBundle);
  const measurer = createJsPdfMeasurer(doc, sansFontName, serifFontName);
  const scene = buildWebsiteResumeScene(
    measurer,
    logoResult.dataUrl,
    sansFontName,
    serifFontName,
    logoResult.precomposed,
    liveContent
  );
  renderSceneToJsPdf(doc, scene);

  const pageCount = doc.getNumberOfPages();
  if (pageCount !== 1) {
    throw new Error(`Expected exactly 1 Resume PDF page, generated ${pageCount}.`);
  }

  const blob = doc.output('blob');
  return {
    blob,
    filename: PDF_FILENAME,
    pageCount,
    sizeBytes: blob.size,
    exportedAtIst: formatIstTimestamp(new Date()),
    scene,
  };
}
