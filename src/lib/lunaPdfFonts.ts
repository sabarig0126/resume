import type { jsPDF as JsPdfType } from 'jspdf';

export type LunaFontStyle = 'normal' | 'bold' | 'italic' | 'bolditalic';

export interface LunaFontBundle {
  normal: string;
  bold: string;
  italic: string;
  bolditalic: string;
}

export interface ResumeFontPairBundle {
  sans: LunaFontBundle;
  serif: LunaFontBundle;
}

const SANS_FONT_FILES: Record<LunaFontStyle, string> = {
  normal: 'LiberationSans-Regular.ttf',
  bold: 'LiberationSans-Bold.ttf',
  italic: 'LiberationSans-Italic.ttf',
  bolditalic: 'LiberationSans-BoldItalic.ttf',
};

const SERIF_FONT_FILES: Record<LunaFontStyle, string> = {
  normal: 'LiberationSerif-Regular.ttf',
  bold: 'LiberationSerif-Bold.ttf',
  italic: 'LiberationSerif-Italic.ttf',
  bolditalic: 'LiberationSerif-BoldItalic.ttf',
};

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function fetchFontSet(files: Record<LunaFontStyle, string>): Promise<LunaFontBundle | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return null;
  try {
    const entries = await Promise.all(
      (Object.entries(files) as Array<[LunaFontStyle, string]>).map(
        async ([style, filename]) => {
          const res = await fetch(`/assets/fonts/${filename}`, { cache: 'no-store' });
          if (!res.ok) throw new Error(`Font fetch failed: ${filename}`);
          const buf = await res.arrayBuffer();
          return [style, arrayBufferToBase64(buf)] as const;
        }
      )
    );
    return Object.fromEntries(entries) as unknown as LunaFontBundle;
  } catch {
    return null;
  }
}

export async function loadLunaPdfFontBundle(): Promise<LunaFontBundle | null> {
  return fetchFontSet(SANS_FONT_FILES);
}

export async function loadResumePdfSerifFontBundle(): Promise<LunaFontBundle | null> {
  return fetchFontSet(SERIF_FONT_FILES);
}

export function registerLunaFontsOnDoc(
  doc: JsPdfType,
  bundle: LunaFontBundle | null
): string {
  if (!bundle) return 'helvetica';
  try {
    (Object.keys(SANS_FONT_FILES) as LunaFontStyle[]).forEach((style) => {
      const file = SANS_FONT_FILES[style];
      doc.addFileToVFS(file, bundle[style]);
      doc.addFont(file, 'LunaDocSans', style);
    });
    return 'LunaDocSans';
  } catch {
    return 'helvetica';
  }
}

export function registerSerifFontsOnDoc(
  doc: JsPdfType,
  bundle: LunaFontBundle | null
): string {
  if (!bundle) return 'times';
  try {
    (Object.keys(SERIF_FONT_FILES) as LunaFontStyle[]).forEach((style) => {
      const file = SERIF_FONT_FILES[style];
      doc.addFileToVFS(file, bundle[style]);
      doc.addFont(file, 'LunaDocSerif', style);
    });
    return 'LunaDocSerif';
  } catch {
    return 'times';
  }
}

export async function waitForLunaDocWebFonts(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load('400 12px "LunaDocSans"'),
      document.fonts.load('700 12px "LunaDocSans"'),
      document.fonts.load('italic 400 12px "LunaDocSans"'),
      document.fonts.load('italic 700 12px "LunaDocSans"'),
      document.fonts.load('400 12px "LunaDocSerif"'),
      document.fonts.load('700 12px "LunaDocSerif"'),
      document.fonts.load('italic 400 12px "LunaDocSerif"'),
      document.fonts.load('italic 700 12px "LunaDocSerif"'),
    ]);
    await document.fonts.ready;
  } catch {
    // Non-fatal fallback
  }
}
