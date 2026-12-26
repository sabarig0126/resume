import type PptxGenJS from 'pptxgenjs';
import {
  captureLiveWebsitePortfolioSlides,
  PORTFOLIO_SLIDE_WATERMARK_PNG,
  type WebsitePortfolioSlidesSnapshot,
} from '../data/websitePortfolioSlides';
import {
  buildWebsitePortfolioSlideScenes,
  STAGE_H_PX,
  STAGE_W_PX,
  type PortfolioSlideScene,
} from './lunaPortfolioSlideLayout';

export interface GeneratedPptxResult {
  blob: Blob;
  filename: string;
  slideCount: number;
  sizeBytes: number;
  exportedAtIst: string;
  scenes: PortfolioSlideScene[];
}

export interface GenerateWebsitePptxOptions {
  watermarkDataUrl?: string | null;
  backgroundDataUrl?: string | null;
  snapshot?: WebsitePortfolioSlidesSnapshot;
}

export const PPTX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.presentationml.presentation';
export const PPTX_FILENAME = 'Sabarivasan_G_Portfolio_Website_Slides.pptx';

function formatExportIst(date: Date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date);
    return `${formatted.replace(/\bam\b/i, 'AM').replace(/\bpm\b/i, 'PM')} IST`;
  } catch {
    return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
  }
}

function stripHash(color: string): string {
  return color.replace(/^#/, '');
}

/**
 * Generates the exact dark teal → subtle electric pink OLED screen gradient
 * with top-left anti-reflective sheen matching PortfolioPdfView.tsx.
 */
function buildWebsiteSlideBackgroundDataUrl(): string | null {
  if (typeof document === 'undefined') return null;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = STAGE_W_PX;
    canvas.height = STAGE_H_PX;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Base OLED gradient matching: bg-gradient-to-br from-[#081C1D] via-[#081C1D] to-[#EC4186]/15
    const base = ctx.createLinearGradient(0, 0, STAGE_W_PX, STAGE_H_PX);
    base.addColorStop(0, '#081C1D');
    base.addColorStop(0.54, '#081C1D');
    base.addColorStop(1, '#2A212C');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, STAGE_W_PX, STAGE_H_PX);

    // Subtle diagonal glass sheen matching: linear-gradient(122deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 26%, transparent 50%)
    const sheen = ctx.createLinearGradient(0, 0, STAGE_W_PX * 0.85, STAGE_H_PX * 0.56);
    sheen.addColorStop(0, 'rgba(255,255,255,0.13)');
    sheen.addColorStop(0.28, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(0.52, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, STAGE_W_PX, STAGE_H_PX);

    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

/**
 * Loads the watermark PNG freshly (no cache) and returns both the raw PNG (for preview with CSS opacity: 0.55)
 * and a pre-alpha-blended 0.55 PNG (so PowerPoint, Keynote, Google Slides & LibreOffice match).
 */
async function loadPortalWatermarkPair(
  watermarkSrc: string = PORTFOLIO_SLIDE_WATERMARK_PNG
): Promise<{ raw: string; faded: string } | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return null;

  try {
    const res = await fetch(watermarkSrc || PORTFOLIO_SLIDE_WATERMARK_PNG, { cache: 'no-store' });
    if (!res.ok) return null;
    const blob = await res.blob();
    const rawUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(new Error('Failed to read portal logo'));
      reader.readAsDataURL(blob);
    });
    if (!rawUrl) return null;

    const faded = await new Promise<string>((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const size = 96;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.globalAlpha = 0.55;
          ctx.drawImage(img, 0, 0, size, size);
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve(rawUrl);
        }
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    });

    return { raw: rawUrl, faded };
  } catch {
    return null;
  }
}

function renderSceneToPptxSlide(
  slide: PptxGenJS.Slide,
  scene: PortfolioSlideScene,
  fadedWatermarkDataUrl: string | null
) {
  if (scene.backgroundDataUrl) {
    slide.background = { data: scene.backgroundDataUrl };
  } else {
    slide.background = { color: stripHash(scene.backgroundHex) };
  }

  for (const p of scene.primitives) {
    if (p.kind === 'rect') {
      const hasFill = Boolean(p.fill);
      const hasStroke = Boolean(p.stroke && (p.strokeWidthPt ?? 0) > 0);
      slide.addShape(p.rx && p.rx > 0 ? 'roundRect' : 'rect', {
        x: p.x,
        y: p.y,
        w: p.w,
        h: p.h,
        rectRadius: p.rx && p.rx > 0 ? p.rx : undefined,
        fill: hasFill && p.fill ? { color: stripHash(p.fill) } : undefined,
        line:
          hasStroke && p.stroke
            ? { color: stripHash(p.stroke), width: p.strokeWidthPt ?? 0.75 }
            : { width: 0 },
      });
      continue;
    }

    if (p.kind === 'line') {
      slide.addShape('line', {
        x: p.x1,
        y: p.y1,
        w: p.x2 - p.x1,
        h: p.y2 - p.y1,
        line: { color: stripHash(p.color), width: p.widthPt },
      });
      continue;
    }

    if (p.kind === 'image') {
      const imgData =
        p.opacity !== undefined && p.opacity < 1 && fadedWatermarkDataUrl
          ? fadedWatermarkDataUrl
          : p.src;
      slide.addImage({
        data: imgData,
        x: p.x,
        y: p.y,
        w: p.w,
        h: p.h,
      });
      continue;
    }

    if (p.kind === 'text') {
      if (p.runs && p.runs.length > 0) {
        slide.addText(
          p.runs.map((r) => ({
            text: r.text,
            options: {
              fontFace: p.fontFace,
              fontSize: r.fontSizePt ?? p.fontSizePt,
              bold: r.bold ?? Boolean(p.bold),
              italic: r.italic ?? Boolean(p.italic),
              color: stripHash(r.color ?? p.color),
              breakLine: r.breakLine,
            },
          })),
          {
            x: p.x,
            y: p.y,
            w: p.w,
            h: p.h,
            align: p.align ?? 'left',
            valign: p.valign ?? 'top',
            lineSpacingMultiple: p.lineSpacingMultiple ?? 1.25,
            charSpacing: p.charSpacingPt,
            margin: 0,
          }
        );
      } else {
        slide.addText(p.text ?? '', {
          x: p.x,
          y: p.y,
          w: p.w,
          h: p.h,
          fontFace: p.fontFace,
          fontSize: p.fontSizePt,
          bold: Boolean(p.bold),
          italic: Boolean(p.italic),
          color: stripHash(p.color),
          align: p.align ?? 'left',
          valign: p.valign ?? 'top',
          lineSpacingMultiple: p.lineSpacingMultiple ?? 1.25,
          charSpacing: p.charSpacingPt,
          margin: 0,
        });
      }
    }
  }
}

/**
 * Direct 1:1 export of the existing 13-slide website Portfolio Section to PPTX.
 * ZERO AI rewriting, ZERO summarizing, ZERO rearranging, ZERO redesign.
 */
export async function generateWebsitePortfolioPptx(
  options?: GenerateWebsitePptxOptions
): Promise<GeneratedPptxResult> {
  const liveSnapshot = options?.snapshot ?? captureLiveWebsitePortfolioSlides();

  const [PptxModule, watermarkPair] = await Promise.all([
    import('pptxgenjs'),
    options && 'watermarkDataUrl' in options
      ? Promise.resolve(
          options.watermarkDataUrl
            ? { raw: options.watermarkDataUrl, faded: options.watermarkDataUrl }
            : null
        )
      : loadPortalWatermarkPair(liveSnapshot.watermarkSrc),
  ]);

  const backgroundDataUrl =
    options && 'backgroundDataUrl' in options
      ? (options.backgroundDataUrl ?? null)
      : buildWebsiteSlideBackgroundDataUrl();

  const scenes = buildWebsitePortfolioSlideScenes(
    watermarkPair?.raw ?? null,
    backgroundDataUrl,
    liveSnapshot
  );
  if (scenes.length !== 13) {
    throw new Error(`Expected exactly 13 website slides, got ${scenes.length}.`);
  }

  const PptxCtor = PptxModule.default;
  const pptx = new PptxCtor();

  const deckAuthor = liveSnapshot.author || 'Sabarivasan G';
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = deckAuthor;
  pptx.company = "Sabarivasan's Portfolio Website";
  pptx.subject = 'Website Portfolio Slideshow (Exact 13-Slide Export)';
  pptx.title = `${deckAuthor} — Website Portfolio Slideshow`;

  for (const scene of scenes) {
    const slide = pptx.addSlide();
    renderSceneToPptxSlide(slide, scene, watermarkPair?.faded ?? null);
  }

  const rawOutput = await pptx.write({ outputType: 'arraybuffer' });
  let arrayBuffer: ArrayBuffer;
  if (rawOutput instanceof ArrayBuffer) {
    arrayBuffer = rawOutput;
  } else if (rawOutput instanceof Blob) {
    arrayBuffer = await rawOutput.arrayBuffer();
  } else if (ArrayBuffer.isView(rawOutput)) {
    const view = new Uint8Array(rawOutput.buffer, rawOutput.byteOffset, rawOutput.byteLength);
    arrayBuffer = view.slice().buffer;
  } else {
    throw new Error('Unexpected PPTX binary output format.');
  }

  const blob = new Blob([arrayBuffer], { type: PPTX_MIME_TYPE });

  return {
    blob,
    filename: PPTX_FILENAME,
    slideCount: scenes.length,
    sizeBytes: blob.size,
    exportedAtIst: formatExportIst(new Date()),
    scenes,
  };
}
