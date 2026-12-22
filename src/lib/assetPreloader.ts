import type { FeatureId } from '../types/portfolio';
import { soundEffects } from './soundEffects';

type ChunkLoader = () => Promise<unknown>;

const VIEW_CHUNK_LOADERS: Partial<Record<FeatureId, ChunkLoader>> = {
  achievements: () => import('../components/views/AchievementsView'),
  skills: () => import('../components/views/SkillsView'),
  certifications: () => import('../components/views/CertificationsView'),
  education: () => import('../components/views/EducationView'),
  projects: () => import('../components/views/ProjectsView'),
  resume: () => import('../components/views/ResumeView'),
  portfolioPdf: () => import('../components/views/PortfolioPdfView'),
  contact: () => import('../components/views/ContactView'),
  privacy: () => import('../components/views/PrivacyPolicyView'),
  terms: () => import('../components/views/TermsView'),
  notFound: () => import('../components/views/NotFoundView'),
};

const MODAL_CHUNK_LOADERS = {
  aboutModal: () => import('../components/AboutMeHighlightModal'),
  projectLightbox: () => import('../components/ProjectLightbox'),
  chatbot: () => import('../components/PortfolioChatbot'),
} as const;

export type ModalChunkKey = keyof typeof MODAL_CHUNK_LOADERS;

const AVIF_CAPABLE_PREFIXES = [
  '/assets/certificates/',
  '/assets/organizations/',
  '/assets/aistudio/Watercolor_Dog-Filter_Group_Selfie_a2b3ea92',
  '/assets/aistudio/image_f02d2107-',
] as const;

let cachedSupportsAvif: boolean | null = null;

function supportsAvifDisplay(): boolean {
  if (cachedSupportsAvif !== null) return cachedSupportsAvif;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    cachedSupportsAvif = canvas.toDataURL('image/avif').startsWith('data:image/avif');
  } catch {
    cachedSupportsAvif = false;
  }
  return cachedSupportsAvif;
}

export function toAvifUrl(url: string): string | undefined {
  if (!url) return undefined;
  if (url.endsWith('.avif')) return url;
  const isEligible = AVIF_CAPABLE_PREFIXES.some((prefix) => url.startsWith(prefix));
  if (!isEligible) return undefined;
  return url.replace(/\.(webp|png|jpe?g)$/i, '.avif');
}

export function toCertificateThumbUrl(url: string): string {
  if (!url.startsWith('/assets/certificates/') || url.includes('/thumbs/')) {
    return url;
  }
  return url.replace('/assets/certificates/', '/assets/certificates/thumbs/');
}

function appendWidthSuffix(url: string, width: number, ext: 'avif' | 'webp'): string {
  return url.replace(/\.(avif|webp|png|jpe?g)$/i, `-${width}.${ext}`);
}

export function toResponsiveThumbSrcSets(imageUrl: string): {
  avifSrcSet?: string;
  webpSrcSet?: string;
} {
  if (!imageUrl.startsWith('/assets/certificates/')) {
    return {};
  }
  const thumbWebp = toCertificateThumbUrl(imageUrl);
  const thumbAvif = thumbWebp.replace(/\.webp$/i, '.avif');
  return {
    avifSrcSet: `${appendWidthSuffix(thumbWebp, 420, 'avif')} 420w, ${thumbAvif} 640w, ${appendWidthSuffix(thumbWebp, 960, 'avif')} 960w`,
    webpSrcSet: `${appendWidthSuffix(thumbWebp, 420, 'webp')} 420w, ${thumbWebp} 640w, ${appendWidthSuffix(thumbWebp, 960, 'webp')} 960w`,
  };
}

export function toResponsiveCertificateFullSrcSets(imageUrl: string): {
  avifSrcSet?: string;
  webpSrcSet?: string;
} {
  if (!imageUrl.startsWith('/assets/certificates/')) {
    return {};
  }
  const thumbWebp = toCertificateThumbUrl(imageUrl);
  const fullAvif = imageUrl.replace(/\.webp$/i, '.avif');
  return {
    avifSrcSet: `${appendWidthSuffix(thumbWebp, 960, 'avif')} 960w, ${fullAvif} 1400w`,
    webpSrcSet: `${appendWidthSuffix(thumbWebp, 960, 'webp')} 960w, ${imageUrl} 1400w`,
  };
}

export function toResponsiveItemImageSrcSets(imageUrl: string): {
  avifSrcSet?: string;
  webpSrcSet?: string;
} {
  if (imageUrl.startsWith('/assets/aistudio/Watercolor_Dog-Filter_Group_Selfie_a2b3ea92.webp')) {
    const base = '/assets/aistudio/Watercolor_Dog-Filter_Group_Selfie_a2b3ea92';
    return {
      avifSrcSet: `${base}-640.avif 640w, ${base}-1024.avif 1024w, ${base}.avif 1672w`,
      webpSrcSet: `${base}-640.webp 640w, ${base}-1024.webp 1024w, ${base}.webp 1672w`,
    };
  }
  if (imageUrl.startsWith('/assets/certificates/')) {
    return toResponsiveCertificateFullSrcSets(imageUrl);
  }
  return {};
}

export function pickCertificateThumbWarmUrl(imageUrl: string): string {
  const thumbWebp = toCertificateThumbUrl(imageUrl);
  if (typeof window === 'undefined' || !imageUrl.startsWith('/assets/certificates/')) {
    return thumbWebp;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = window.innerWidth || 1280;
  const renderedWidth =
    vw < 768 ? Math.max(vw - 56, 260) : vw < 1280 ? Math.max(vw * 0.5 - 64, 320) : 430;
  const neededPx = renderedWidth * dpr;
  if (neededPx <= 420) return appendWidthSuffix(thumbWebp, 420, 'webp');
  if (neededPx <= 640) return thumbWebp;
  return appendWidthSuffix(thumbWebp, 960, 'webp');
}

export function pickCertificateFullWarmUrl(imageUrl: string): string {
  if (typeof window === 'undefined' || !imageUrl.startsWith('/assets/certificates/')) {
    return imageUrl;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = window.innerWidth || 1280;
  const renderedWidth = vw <= 768 ? vw * 0.94 : 860;
  if (renderedWidth * dpr <= 960) {
    return appendWidthSuffix(toCertificateThumbUrl(imageUrl), 960, 'webp');
  }
  return imageUrl;
}

export function pickAboutPortraitWarmUrl(): string {
  if (typeof window === 'undefined') {
    return '/assets/aistudio/image_f02d2107-320.webp';
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = window.innerWidth || 1280;
  const renderedWidth = vw <= 639 ? 64 : vw <= 767 ? 96 : 112;
  return renderedWidth * dpr <= 160
    ? '/assets/aistudio/image_f02d2107-160.webp'
    : '/assets/aistudio/image_f02d2107-320.webp';
}

const prefetchedChunks = new Map<string, Promise<unknown>>();
const prefetchedLinks = new Set<string>();
const warmedImages = new Set<string>();
const decodedImages = new Set<string>();
let backgroundPrewarmStarted = false;

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

interface IdleDeadlineLike {
  timeRemaining?: () => number;
}

function isConstrainedNetwork(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike })
    .connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g';
}

function runLoaderOnce(key: string, loader: ChunkLoader): Promise<unknown> {
  const existing = prefetchedChunks.get(key);
  if (existing) return existing;

  const promise = loader().catch(() => {
    prefetchedChunks.delete(key);
  });
  prefetchedChunks.set(key, promise);
  return promise;
}

export function injectPrefetchHint(
  url: string,
  asType: 'image' | 'script' | 'style' = 'image',
  mimeType?: string
): void {
  if (typeof document === 'undefined' || !url || prefetchedLinks.has(url) || isConstrainedNetwork()) {
    return;
  }
  prefetchedLinks.add(url);

  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = asType;
  link.href = url;
  if (mimeType) {
    link.type = mimeType;
  }
  document.head.appendChild(link);
}

export function prefetchViewChunk(feature: FeatureId): void {
  const loader = VIEW_CHUNK_LOADERS[feature];
  if (!loader) return;
  void runLoaderOnce(`view:${feature}`, loader);
}

export function prefetchModalChunk(key: ModalChunkKey): void {
  const loader = MODAL_CHUNK_LOADERS[key];
  if (!loader) return;
  void runLoaderOnce(`modal:${key}`, loader);
}

export function prefetchAllNavigationChunks(): void {
  if (isConstrainedNetwork()) return;

  const primaryViews: readonly FeatureId[] = [
    'achievements',
    'skills',
    'certifications',
    'education',
    'projects',
    'resume',
    'portfolioPdf',
    'contact',
  ];

  for (const feature of primaryViews) {
    prefetchViewChunk(feature);
  }
  prefetchModalChunk('aboutModal');
  prefetchModalChunk('projectLightbox');
  prefetchModalChunk('chatbot');
}

export function warmImage(
  url: string,
  options?: { decode?: boolean; priority?: 'high' | 'low' | 'auto' }
): void {
  if (typeof window === 'undefined' || !url) return;

  const resolvedUrl =
    supportsAvifDisplay() ? toAvifUrl(url) ?? url : url;

  const wantsDecode = Boolean(options?.decode);
  if (warmedImages.has(resolvedUrl) && (!wantsDecode || decodedImages.has(resolvedUrl))) {
    return;
  }

  warmedImages.add(resolvedUrl);
  if (wantsDecode) {
    decodedImages.add(resolvedUrl);
  }

  if (options?.priority === 'low') {
    injectPrefetchHint(
      resolvedUrl,
      'image',
      resolvedUrl.endsWith('.avif') ? 'image/avif' : resolvedUrl.endsWith('.webp') ? 'image/webp' : undefined
    );
    return;
  }

  const img = new Image();
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  if (options?.priority && 'fetchPriority' in img) {
    (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority =
      options.priority;
  }

  img.onerror = () => {
    warmedImages.delete(resolvedUrl);
    decodedImages.delete(resolvedUrl);
  };

  img.src = resolvedUrl;
  if (wantsDecode && typeof img.decode === 'function') {
    void img.decode().catch(() => {
      // Fallback gracefully if image decode rejects before load
    });
  }
}

export function warmImageBatch(
  urls: readonly string[],
  options?: { decode?: boolean; limit?: number; priority?: 'high' | 'low' | 'auto' }
): void {
  if (typeof window === 'undefined' || isConstrainedNetwork()) return;

  const maxCount = options?.limit ?? urls.length;
  const targetUrls = urls.slice(0, maxCount);

  for (const url of targetUrls) {
    warmImage(url, {
      decode: options?.decode,
      priority: options?.priority ?? 'low',
    });
  }
}

function scheduleIdleTask(
  task: (deadline?: IdleDeadlineLike) => void,
  fallbackDelayMs: number
): number {
  if (typeof window === 'undefined') return 0;
  const win = window as Window & {
    requestIdleCallback?: (
      cb: (deadline: IdleDeadlineLike) => void,
      opts?: { timeout?: number }
    ) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    return win.requestIdleCallback(task, { timeout: fallbackDelayMs + 700 });
  }
  return window.setTimeout(() => task(), fallbackDelayMs);
}

export function scheduleBackgroundPrewarm(): void {
  if (
    typeof window === 'undefined' ||
    backgroundPrewarmStarted ||
    isConstrainedNetwork()
  ) {
    return;
  }
  backgroundPrewarmStarted = true;

  const idleQueue: Array<() => void> = [
    () => soundEffects.preloadIdleBuffers(),
    () => prefetchModalChunk('chatbot'),
    () => prefetchModalChunk('aboutModal'),
    () => prefetchModalChunk('projectLightbox'),
    () => prefetchViewChunk('achievements'),
    () => prefetchViewChunk('certifications'),
    () => prefetchViewChunk('skills'),
    () => prefetchViewChunk('education'),
    () => prefetchViewChunk('projects'),
    () => prefetchViewChunk('resume'),
    () => prefetchViewChunk('portfolioPdf'),
    () => prefetchViewChunk('contact'),
    () => prefetchViewChunk('privacy'),
    () => prefetchViewChunk('terms'),
    // Low-priority prefetch hints only for lead achievement & assistant avatar
    () => warmImage('/assets/organizations/nptel-iit-madras.webp', { priority: 'low' }),
  ];

  let index = 0;
  const drainQueue = (deadline?: IdleDeadlineLike) => {
    while (index < idleQueue.length) {
      idleQueue[index]();
      index += 1;
      if (
        index < idleQueue.length &&
        deadline?.timeRemaining &&
        deadline.timeRemaining() <= 3
      ) {
        scheduleIdleTask(drainQueue, 180);
        return;
      }
      // Yield between steps even when requestIdleCallback isn't supported
      if (index < idleQueue.length && !deadline?.timeRemaining) {
        scheduleIdleTask(drainQueue, 60);
        return;
      }
    }
  };

  scheduleIdleTask(drainQueue, 180);
}
