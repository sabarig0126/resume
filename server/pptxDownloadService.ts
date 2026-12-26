import crypto from 'node:crypto';

export const PPTX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.presentationml.presentation';
export const DEFAULT_PPTX_FILENAME = 'Sabarivasan_G_Portfolio_Website_Slides.pptx';
export const MAX_PPTX_UPLOAD_BYTES = 25 * 1024 * 1024;
const MIN_PPTX_UPLOAD_BYTES = 1024;
const STAGED_PPTX_TTL_MS = 90_000;
const MAX_STAGED_ENTRIES = 20;
const SAFE_TOKEN_RE = /^[a-f0-9]{32}$/;

interface StagedPptxEntry {
  buffer: Buffer;
  filename: string;
  expiresAt: number;
}

const stagedPptxStore = new Map<string, StagedPptxEntry>();

function pruneExpiredEntries(now: number = Date.now()): void {
  for (const [token, entry] of stagedPptxStore.entries()) {
    if (entry.expiresAt <= now) {
      stagedPptxStore.delete(token);
    }
  }
}

export function sanitizePptxFilename(rawName?: string | null): string {
  if (!rawName || typeof rawName !== 'string') return DEFAULT_PPTX_FILENAME;
  const baseOnly = rawName
    .replace(/[\r\n\0/\\]/g, '')
    .trim();
  const safeBase = baseOnly.replace(/[^A-Za-z0-9_.-]/g, '_');
  if (!safeBase || safeBase.startsWith('.')) return DEFAULT_PPTX_FILENAME;
  const withExt = safeBase.toLowerCase().endsWith('.pptx')
    ? safeBase
    : `${safeBase.replace(/\.zip$/i, '')}.pptx`;
  return withExt.length > 120 ? DEFAULT_PPTX_FILENAME : withExt;
}

/**
 * Verifies the uploaded binary buffer is a genuine OOXML PowerPoint (.pptx) archive
 * rather than a generic .zip or arbitrary non-PPTX file.
 */
export function isValidPptxArchiveBuffer(buffer: Buffer): boolean {
  if (!Buffer.isBuffer(buffer)) return false;
  if (buffer.length < MIN_PPTX_UPLOAD_BYTES || buffer.length > MAX_PPTX_UPLOAD_BYTES) {
    return false;
  }
  // ZIP local file header magic bytes: PK\x03\x04
  if (
    buffer[0] !== 0x50 ||
    buffer[1] !== 0x4b ||
    buffer[2] !== 0x03 ||
    buffer[3] !== 0x04
  ) {
    return false;
  }
  // ZIP End of Central Directory signature anywhere near end of file: PK\x05\x06
  const eocdSearchStart = Math.max(0, buffer.length - 65558);
  const eocdIdx = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocdIdx < eocdSearchStart) return false;

  // OOXML entry names inside ZIP central/local headers are plain ASCII
  const hasContentTypes = buffer.includes(Buffer.from('[Content_Types].xml', 'ascii'));
  const hasPresentation = buffer.includes(Buffer.from('ppt/presentation.xml', 'ascii'));
  const hasSlide1 = buffer.includes(Buffer.from('ppt/slides/slide1.xml', 'ascii'));
  return hasContentTypes && hasPresentation && hasSlide1;
}

export function stagePptxDownloadBuffer(
  buffer: Buffer,
  requestedFilename?: string | null
): { token: string; filename: string; downloadUrl: string; sizeBytes: number } | null {
  if (!isValidPptxArchiveBuffer(buffer)) {
    return null;
  }

  const now = Date.now();
  pruneExpiredEntries(now);

  while (stagedPptxStore.size >= MAX_STAGED_ENTRIES) {
    const oldestKey = stagedPptxStore.keys().next().value;
    if (!oldestKey) break;
    stagedPptxStore.delete(oldestKey);
  }

  const token = crypto.randomBytes(16).toString('hex');
  const filename = sanitizePptxFilename(requestedFilename);
  stagedPptxStore.set(token, {
    buffer,
    filename,
    expiresAt: now + STAGED_PPTX_TTL_MS,
  });

  return {
    token,
    filename,
    downloadUrl: `/api/pptx-download/${token}/${encodeURIComponent(filename)}`,
    sizeBytes: buffer.length,
  };
}

export function getStagedPptxDownload(token: string): StagedPptxEntry | null {
  if (!SAFE_TOKEN_RE.test(token)) return null;
  const now = Date.now();
  pruneExpiredEntries(now);
  const entry = stagedPptxStore.get(token);
  if (!entry || entry.expiresAt <= now) {
    stagedPptxStore.delete(token);
    return null;
  }
  return entry;
}

export function buildPptxDownloadHeaders(filename: string, byteLength: number): Record<string, string> {
  const safeName = sanitizePptxFilename(filename);
  const encodedName = encodeURIComponent(safeName);
  return {
    'Content-Type': PPTX_MIME_TYPE,
    'Content-Disposition': `attachment; filename="${safeName}"; filename*=UTF-8''${encodedName}`,
    'Content-Length': String(byteLength),
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    Pragma: 'no-cache',
  };
}
