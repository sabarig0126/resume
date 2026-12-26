import dotenv from 'dotenv';
import express from 'express';

dotenv.config();
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {
  extractClientIp,
  getRuntimeGroqConfig,
  processGroqChat,
} from './server/groqChatService.ts';
import { processLunaDocumentGeneration } from './server/lunaDocumentService.ts';
import {
  buildPptxDownloadHeaders,
  getStagedPptxDownload,
  MAX_PPTX_UPLOAD_BYTES,
  PPTX_MIME_TYPE,
  stagePptxDownloadBuffer,
} from './server/pptxDownloadService.ts';

const PORT = Number(process.env.PORT) || 3000;

const SITEMAP_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/achievements', changefreq: 'monthly', priority: '0.8' },
  { path: '/skills', changefreq: 'monthly', priority: '0.8' },
  { path: '/certifications', changefreq: 'monthly', priority: '0.8' },
  { path: '/education', changefreq: 'monthly', priority: '0.8' },
  { path: '/projects', changefreq: 'monthly', priority: '0.7' },
  { path: '/resume', changefreq: 'monthly', priority: '0.8' },
  { path: '/portfolio-deck', changefreq: 'monthly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms', changefreq: 'yearly', priority: '0.3' },
] as const;

const SAFE_HOST_RE = /^(?:\[[a-fA-F0-9:]+\]|[a-zA-Z0-9.-]+)(?::\d{1,5})?$/;
const ENV_RELOAD_THROTTLE_MS = 30_000;
let lastEnvReloadAttemptMs = 0;

function sanitizeHostHeader(rawHost: string | undefined): string {
  if (!rawHost) return '';
  const cleaned = rawHost.replace(/[\r\n]/g, '').trim();
  if (!cleaned || !SAFE_HOST_RE.test(cleaned)) return '';
  return cleaned;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function reloadEnvIfMissing(): void {
  if (process.env.GROQ_API_KEY?.trim()) return;
  const now = Date.now();
  if (now - lastEnvReloadAttemptMs < ENV_RELOAD_THROTTLE_MS) return;
  lastEnvReloadAttemptMs = now;
  dotenv.config({ override: true });
}

function isLocalHostname(host: string): boolean {
  const bare = host.split(':')[0]?.toLowerCase() ?? '';
  return (
    bare === 'localhost' ||
    bare === '127.0.0.1' ||
    bare === '0.0.0.0' ||
    bare === '[::1]' ||
    bare === '::1'
  );
}

function resolveCanonicalBaseUrl(req: express.Request): string {
  const envUrl = (process.env.SITE_URL || process.env.VITE_SITE_URL || '')
    .replace(/[\r\n]/g, '')
    .trim()
    .replace(/\/+$/, '');
  if (envUrl && /^https?:\/\/[^\s"'<>]+$/i.test(envUrl)) return envUrl;
  const host = sanitizeHostHeader(req.get('host'));
  if (!host) return '';
  const proto = isLocalHostname(host) ? (req.protocol === 'https' ? 'https' : 'http') : 'https';
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const isProduction = process.env.NODE_ENV === 'production';

  // Force HTTPS in production on public hosts & apply defensive security headers
  app.use((req, res, next) => {
    const host = sanitizeHostHeader(req.get('host'));
    const forwardedProto = req.get('x-forwarded-proto');

    if (
      isProduction &&
      (req.method === 'GET' || req.method === 'HEAD') &&
      host &&
      !isLocalHostname(host) &&
      forwardedProto &&
      forwardedProto.toLowerCase() === 'http'
    ) {
      res.redirect(301, `https://${host}${req.originalUrl}`);
      return;
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    if (isProduction && (req.secure || forwardedProto === 'https')) {
      res.setHeader(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains; preload'
      );
    }

    next();
  });

  app.use((req, res, next) => {
    const acceptEncoding = String(req.headers['accept-encoding'] ?? '');
    if (
      req.method === 'HEAD' ||
      !/\bgzip\b/i.test(acceptEncoding) ||
      req.headers.range
    ) {
      next();
      return;
    }

    const origSend = res.send.bind(res);
    res.send = (body?: unknown) => {
      if (res.headersSent || res.getHeader('content-encoding')) {
        return origSend(body);
      }
      const contentType = String(res.getHeader('content-type') ?? '');
      const isCompressible =
        /^(text\/|application\/(json|javascript|xml|xhtml\+xml)|image\/svg\+xml)/i.test(
          contentType
        ) || (typeof body === 'string' && !contentType);

      if (!isCompressible) {
        return origSend(body);
      }

      const rawBuf = Buffer.isBuffer(body)
        ? body
        : typeof body === 'string'
          ? Buffer.from(body)
          : body !== null && typeof body === 'object'
            ? Buffer.from(JSON.stringify(body))
            : null;

      if (!rawBuf || rawBuf.length < 1024) {
        return origSend(body);
      }

      try {
        const compressed = zlib.gzipSync(rawBuf, { level: 6 });
        if (compressed.length < rawBuf.length) {
          if (!contentType && typeof body !== 'string' && !Buffer.isBuffer(body)) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
          } else if (!contentType && typeof body === 'string') {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
          }
          res.setHeader('Content-Encoding', 'gzip');
          res.setHeader('Vary', 'Accept-Encoding');
          res.setHeader('Content-Length', String(compressed.length));
          res.end(compressed);
          return res;
        }
      } catch {
        // Fall through to uncompressed response if gzip fails
      }

      return origSend(body);
    };

    next();
  });

  app.use(express.json({ limit: '96kb' }));

  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolveCanonicalBaseUrl(req);
    const sitemapUrl = baseUrl
      ? `${baseUrl.replace(/[\r\n]/g, '')}/sitemap.xml`
      : '/sitemap.xml';
    res.type('text/plain; charset=utf-8');
    res.send(
      `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${sitemapUrl}\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolveCanonicalBaseUrl(req);
    const urlEntries = SITEMAP_ROUTES.map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(`${baseUrl}${entry.path}`)}</loc>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    ).join('\n');

    res.type('application/xml; charset=utf-8');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`
    );
  });

  app.get('/api/health', (_req, res) => {
    reloadEnvIfMissing();
    const { groqKeyConfigured, baseUrl, model } = getRuntimeGroqConfig();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      endpoint: '/api/chat',
      groqKeyConfigured,
      baseUrl,
      model,
    });
  });

  app.all('/api/health', (_req, res) => {
    res.setHeader('Allow', 'GET, HEAD');
    res.setHeader('Cache-Control', 'no-store');
    res.status(405).json({
      ok: false,
      error: 'Method not allowed. Use GET /api/health.',
      code: 'METHOD_NOT_ALLOWED',
    });
  });

  app.post('/api/chat', async (req, res) => {
    reloadEnvIfMissing();
    const requestId = `e-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    const clientIp = extractClientIp(req.headers, req.ip || req.socket.remoteAddress, true);
    const result = await processGroqChat(req.body, requestId, clientIp);
    res.setHeader('Cache-Control', 'no-store');
    if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
    }
    // Reverse proxies (including Cloud Run/nginx) intercept 502/503/504 with HTML warmup pages.
    // Remap those to 500/408 so structured JSON error payloads always reach the browser client.
    const safeStatus =
      result.status === 504
        ? 408
        : result.status === 502 || result.status === 503
          ? 500
          : result.status;
    res.status(safeStatus).json(result.body);
  });

  app.all('/api/chat', (req, res) => {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    res.status(405).json({
      error: 'Method not allowed. Use POST /api/chat.',
      code: 'METHOD_NOT_ALLOWED',
    });
  });

  app.post('/api/generate-document', async (req, res) => {
    reloadEnvIfMissing();
    const requestId = `d-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    const clientIp = extractClientIp(req.headers, req.ip || req.socket.remoteAddress, true);
    const result = await processLunaDocumentGeneration(req.body, requestId, clientIp);
    res.setHeader('Cache-Control', 'no-store');
    if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
    }
    const safeStatus =
      result.status === 504
        ? 408
        : result.status === 502 || result.status === 503
          ? 500
          : result.status;
    res.status(safeStatus).json(result.body);
  });

  app.all('/api/generate-document', (req, res) => {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    res.status(405).json({
      ok: false,
      error: 'Method not allowed. Use POST /api/generate-document.',
      code: 'METHOD_NOT_ALLOWED',
    });
  });

  app.post(
    '/api/pptx-download',
    express.raw({
      type: [PPTX_MIME_TYPE, 'application/octet-stream'],
      limit: MAX_PPTX_UPLOAD_BYTES,
    }),
    (req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      if (!Buffer.isBuffer(req.body)) {
        res.status(400).json({
          ok: false,
          error: 'Expected raw binary PPTX payload.',
          code: 'INVALID_PPTX_BODY',
        });
        return;
      }

      const requestedName =
        typeof req.headers['x-pptx-filename'] === 'string'
          ? req.headers['x-pptx-filename']
          : undefined;
      const staged = stagePptxDownloadBuffer(req.body, requestedName);
      if (!staged) {
        res.status(400).json({
          ok: false,
          error: 'Uploaded payload is not a valid PowerPoint (.pptx) OOXML archive.',
          code: 'INVALID_PPTX_ARCHIVE',
        });
        return;
      }

      res.status(200).json({
        ok: true,
        token: staged.token,
        filename: staged.filename,
        mimeType: PPTX_MIME_TYPE,
        sizeBytes: staged.sizeBytes,
        downloadUrl: staged.downloadUrl,
      });
    }
  );

  app.all('/api/pptx-download', (req, res) => {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    res.status(405).json({
      ok: false,
      error: 'Method not allowed. Use POST /api/pptx-download.',
      code: 'METHOD_NOT_ALLOWED',
    });
  });

  app.get('/api/pptx-download/:token/:filename', (req, res) => {
    const entry = getStagedPptxDownload(req.params.token);
    if (!entry) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(404).json({
        ok: false,
        error: 'PPTX download session expired or not found. Please click Download PPTX again.',
        code: 'PPTX_NOT_FOUND',
      });
      return;
    }

    const headers = buildPptxDownloadHeaders(entry.filename, entry.buffer.length);
    for (const [k, v] of Object.entries(headers)) {
      res.setHeader(k, v);
    }
    res.status(200);
    res.end(entry.buffer);
  });

  app.head('/api/pptx-download/:token/:filename', (req, res) => {
    const entry = getStagedPptxDownload(req.params.token);
    if (!entry) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(404).end();
      return;
    }

    const headers = buildPptxDownloadHeaders(entry.filename, entry.buffer.length);
    for (const [k, v] of Object.entries(headers)) {
      res.setHeader(k, v);
    }
    res.status(200).end();
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.', code: 'NOT_FOUND' });
  });

  app.use(
    (
      err: { type?: string; status?: number; message?: string },
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (!req.path.startsWith('/api')) {
        next(err);
        return;
      }
      if (err?.type === 'entity.parse.failed') {
        res.status(400).json({
          error: 'Invalid JSON request body.',
          code: 'INVALID_JSON',
        });
        return;
      }
      if (err?.type === 'entity.too.large') {
        res.status(413).json({
          error: 'Request payload is too large.',
          code: 'PAYLOAD_TOO_LARGE',
        });
        return;
      }
      const status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 500;
      res.status(status).json({
        error: 'Internal server error while processing chat request.',
        code: 'SERVER_ERROR',
      });
    }
  );

  if (!isProduction) {
    const publicAssetsDir = path.resolve(import.meta.dirname, 'public', 'assets');
    app.use(
      '/assets',
      express.static(publicAssetsDir, {
        etag: true,
        lastModified: true,
        setHeaders: (res, filePath) => {
          if (/\.(avif|webp|png|jpe?g|svg|ico|pdf)$/i.test(filePath)) {
            res.setHeader(
              'Cache-Control',
              'public, max-age=3600, stale-while-revalidate=86400'
            );
          }
        },
      })
    );

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    const gzipStaticCache = new Map<string, { mtimeMs: number; buf: Buffer; mime: string }>();
    const MAX_GZIP_CACHE_ENTRIES = 64;
    const COMPRESSIBLE_EXT_MIME: Record<string, string> = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.mjs': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.json': 'application/json; charset=utf-8',
      '.xml': 'application/xml; charset=utf-8',
      '.txt': 'text/plain; charset=utf-8',
    };

    const setStaticCacheHeader = (res: express.Response, filePath: string) => {
      const normalized = filePath.replace(/\\/g, '/');
      if (normalized.endsWith('/index.html')) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        return;
      }
      if (/\/assets\/[^/]+-[a-zA-Z0-9_-]{6,}\.(js|css|woff2?)$/i.test(normalized)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        return;
      }
      if (/\.(avif|webp|png|jpe?g|svg|ico|pdf)$/i.test(normalized)) {
        res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=2592000');
      }
    };

    const sendGzippedFile = (
      req: express.Request,
      res: express.Response,
      candidatePath: string
    ): boolean => {
      if (
        req.method !== 'GET' ||
        req.headers.range ||
        !/\bgzip\b/i.test(String(req.headers['accept-encoding'] ?? ''))
      ) {
        return false;
      }
      const resolved = path.resolve(candidatePath);
      if (resolved !== distDir && !resolved.startsWith(`${distDir}${path.sep}`)) {
        return false;
      }
      const ext = path.extname(resolved).toLowerCase();
      const mime = COMPRESSIBLE_EXT_MIME[ext];
      if (!mime) return false;

      try {
        const stat = fs.statSync(resolved);
        if (!stat.isFile() || stat.size < 1024 || stat.size > 4 * 1024 * 1024) {
          return false;
        }
        let cached = gzipStaticCache.get(resolved);
        if (!cached || cached.mtimeMs !== stat.mtimeMs) {
          const raw = fs.readFileSync(resolved);
          const gz = zlib.gzipSync(raw, { level: 6 });
          if (gz.length >= raw.length) return false;
          if (gzipStaticCache.size >= MAX_GZIP_CACHE_ENTRIES) {
            const oldestKey = gzipStaticCache.keys().next().value;
            if (oldestKey) gzipStaticCache.delete(oldestKey);
          }
          cached = { mtimeMs: stat.mtimeMs, buf: gz, mime };
          gzipStaticCache.set(resolved, cached);
        }
        setStaticCacheHeader(res, resolved);
        res.setHeader('Content-Type', cached.mime);
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        res.setHeader('Content-Length', String(cached.buf.length));
        res.end(cached.buf);
        return true;
      } catch {
        return false;
      }
    };

    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      const relativeReqPath = req.path === '/' ? 'index.html' : req.path.replace(/^\/+/, '');
      const candidate = path.join(distDir, relativeReqPath);
      if (sendGzippedFile(req, res, candidate)) return;
      next();
    });

    app.use(
      express.static(distDir, {
        etag: true,
        lastModified: true,
        setHeaders: setStaticCacheHeader,
      })
    );
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      if (fs.existsSync(indexHtmlPath)) {
        if (sendGzippedFile(req, res, indexHtmlPath)) return;
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        res.sendFile(indexHtmlPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
