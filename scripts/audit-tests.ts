import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { CERTIFICATES } from '../src/data/certificates.ts';
import {
  PROFILE,
  PROOF_METRICS,
  VERIFIED_CERTIFICATES_COUNT,
  VERIFIED_ISSUER_COUNT,
} from '../src/data/projects.ts';
import {
  detectTurnLanguage,
  extractClientIp,
  sanitizeMessages,
} from '../server/groqChatService.ts';
import { evaluateMathExpression } from '../server/liveInternetSearch.ts';
import { buildLiveWebsiteSnapshot } from '../server/livePortfolioAnalyzer.ts';
import {
  generateWebsitePortfolioPptx,
  PPTX_MIME_TYPE,
} from '../src/lib/lunaPortfolioPptxGenerator.ts';

const BASE_URL = process.env.AUDIT_BASE_URL || 'http://127.0.0.1:3000';
const ROOT = path.resolve(import.meta.dirname, '..');

interface TestResult {
  name: string;
  passed: boolean;
  detail?: string;
}

const results: TestResult[] = [];

async function runTest(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    results.push({ name, passed: true });
    console.log(`PASS  ${name}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    results.push({ name, passed: false, detail: msg });
    console.log(`FAIL  ${name}\n      ${msg}`);
  }
}

function rawHttpGet(
  urlPath: string,
  hostHeader: string
): Promise<{ raw: string }> {
  const parsed = new URL(BASE_URL);
  return new Promise((resolve, reject) => {
    const socket = net.createConnection(
      { host: parsed.hostname, port: Number(parsed.port) || 80 },
      () => {
        socket.write(
          `GET ${urlPath} HTTP/1.1\r\nHost: ${hostHeader}\r\nConnection: close\r\n\r\n`
        );
      }
    );
    let data = '';
    socket.setEncoding('utf8');
    socket.on('data', (chunk) => {
      data += chunk;
    });
    socket.on('end', () => resolve({ raw: data }));
    socket.on('error', reject);
  });
}

async function main() {
  console.log(`\nRunning Portfolio Audit Tests against ${BASE_URL}\n`);

  // 1. Data & Integrity Unit Checks
  await runTest('Certificates count (41) and unique issuers (10) match data', () => {
    assert.equal(CERTIFICATES.length, 41);
    assert.equal(VERIFIED_CERTIFICATES_COUNT, 41);
    assert.equal(VERIFIED_ISSUER_COUNT, 10);
    const ids = new Set(CERTIFICATES.map((c) => c.id));
    assert.equal(ids.size, CERTIFICATES.length, 'Duplicate certificate IDs found');
    assert.equal(PROOF_METRICS[0]?.value, '41');
  });

  await runTest('All 41 certificate assets and responsive variants exist on disk', () => {
    const missing: string[] = [];
    for (const cert of CERTIFICATES) {
      const fullWebp = path.join(ROOT, 'public', cert.imageUrl);
      const fullAvif = fullWebp.replace(/\.webp$/i, '.avif');
      const thumbWebp = fullWebp.replace('/assets/certificates/', '/assets/certificates/thumbs/');
      const thumbAvif = thumbWebp.replace(/\.webp$/i, '.avif');
      const w420Webp = thumbWebp.replace(/\.webp$/i, '-420.webp');
      const w420Avif = thumbWebp.replace(/\.webp$/i, '-420.avif');
      const w960Webp = thumbWebp.replace(/\.webp$/i, '-960.webp');
      const w960Avif = thumbWebp.replace(/\.webp$/i, '-960.avif');
      for (const file of [fullWebp, fullAvif, thumbWebp, thumbAvif, w420Webp, w420Avif, w960Webp, w960Avif]) {
        if (!fs.existsSync(file)) missing.push(path.relative(ROOT, file));
      }
    }
    assert.equal(missing.length, 0, `Missing cert files: ${missing.slice(0, 5).join(', ')}`);
  });

  await runTest('All static /assets/ references across src/ and index.html exist', () => {
    const scanFiles: string[] = [path.join(ROOT, 'index.html')];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|tsx|css|html)$/.test(entry.name)) scanFiles.push(full);
      }
    };
    walk(path.join(ROOT, 'src'));

    const missing = new Set<string>();
    const refRe = /\/assets\/[A-Za-z0-9_./-]+\.(?:avif|webp|png|jpe?g|svg|ico|pdf)/gi;
    for (const file of scanFiles) {
      const content = fs.readFileSync(file, 'utf8');
      for (const match of content.matchAll(refRe)) {
        const ref = match[0];
        const diskPath = path.join(ROOT, 'public', ref);
        if (!fs.existsSync(diskPath)) missing.add(`${path.relative(ROOT, file)} -> ${ref}`);
      }
    }
    assert.equal(missing.size, 0, `Missing asset refs: ${Array.from(missing).join('; ')}`);
  });

  // 2. Regression checks for preserved UI requirements
  await runTest('Overview verbatim About Me, Career Objective, and non-clickable names preserved', () => {
    assert.equal(
      PROFILE.aboutLead,
      'Second-year B.Tech Artificial Intelligence and Data Science student at Sri Ramakrishna Institute of Technology, passionate about programming, data analysis, and emerging technologies, building skills through certified courses and hands-on practice.'
    );
    assert.equal(
      PROFILE.careerObjective,
      'To build a successful career in technology by applying my knowledge of programming, data analysis and mathematics to Artificial Intelligence and Data Science, growing through continuous learning, dedication and hands-on practice.'
    );
    const overviewSrc = fs.readFileSync(path.join(ROOT, 'src/components/views/OverviewView.tsx'), 'utf8');
    assert.match(overviewSrc, /data-cursor="text"[\s\S]*Sabarivasan(?:&apos;|')s Profile/);
    assert.match(overviewSrc, /data-cursor="text"[\s\S]*PROFILE\.name/);
    assert.doesNotMatch(overviewSrc, /<a\b/);
  });

  await runTest('Header renders floating glass navbar with non-clickable Sabarivasan G text', () => {
    const headerSrc = fs.readFileSync(path.join(ROOT, 'src/components/Header.tsx'), 'utf8');
    assert.match(headerSrc, /backdrop-blur-xl/);
    assert.match(headerSrc, /<span[^>]*data-cursor="text"[^>]*data-glass-ripple="none"[^>]*>\s*\{PROFILE\.name\}\s*<\/span>/);
    assert.doesNotMatch(headerSrc, /<a\b/);
  });

  await runTest('Footer contains exact required text and 3 links in order', () => {
    const footerSrc = fs.readFileSync(path.join(ROOT, 'src/components/SiteFooter.tsx'), 'utf8');
    const cIdx = footerSrc.indexOf('© 2026 Sabarivasan’s Portfolio Website. All Rights Reserved.');
    const pIdx = footerSrc.indexOf('Privacy Policy');
    const tIdx = footerSrc.indexOf('Terms &amp; Conditions');
    const kIdx = footerSrc.indexOf('Cookie Preferences');
    assert.ok(cIdx !== -1 && pIdx > cIdx && tIdx > pIdx && kIdx > tIdx, 'Footer text/order mismatch');
  });

  await runTest('Strict hyperlink rule: content <a>/href restricted exclusively to ContactView (plus internal footer legal routes)', () => {
    const allSrcFiles: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(entry.name)) allSrcFiles.push(full);
      }
    };
    walk(path.join(ROOT, 'src'));

    for (const full of allSrcFiles) {
      const rel = path.relative(ROOT, full).replace(/\\/g, '/');
      if (rel === 'src/components/views/ContactView.tsx') continue;
      if (rel === 'src/components/SiteFooter.tsx') continue;
      const src = fs.readFileSync(full, 'utf8');
      assert.doesNotMatch(src, /<a\b/, `${rel} contains an unauthorized <a> tag`);
      if (rel === 'src/components/ChatMarkdown.tsx') {
        assert.doesNotMatch(src, /\bhref\s*=/, `${rel} contains an unauthorized href attribute`);
      } else if (rel !== 'src/lib/seo.ts' && rel !== 'src/lib/assetPreloader.ts') {
        assert.doesNotMatch(src, /\bhref\s*=/, `${rel} contains an unauthorized href attribute`);
      }
    }

    const footerSrc = fs.readFileSync(path.join(ROOT, 'src/components/SiteFooter.tsx'), 'utf8');
    const footerHrefs = Array.from(footerSrc.matchAll(/\bhref=\{([^}]+)\}/g)).map((m) => m[1].trim());
    assert.deepEqual(
      footerHrefs,
      ['FEATURE_PATHS.privacy', 'FEATURE_PATHS.terms'],
      `Unexpected footer hrefs: ${footerHrefs.join(', ')}`
    );

    const contactSrc = fs.readFileSync(path.join(ROOT, 'src/components/views/ContactView.tsx'), 'utf8');
    const contactAnchorCount = (contactSrc.match(/<a\b/g) || []).length;
    assert.equal(contactAnchorCount, 6, `Expected 6 approved <a> tags on ContactView, found ${contactAnchorCount}`);
    assert.ok(!contactSrc.includes('after:inset-0'), 'GitHub link must not stretch across the entire card');
    assert.ok(contactSrc.includes('maxLength={120}'), 'Company name input missing maxLength={120}');
    assert.ok(contactSrc.includes('maxLength={160}'), 'Email input missing maxLength={160}');
    assert.ok(contactSrc.includes('maxLength={3000}'), 'Message textarea missing maxLength={3000}');
  });

  await runTest('Static safety & UX hygiene: zero native tooltips, zero dangerous DOM sinks, zero window.open/alert', () => {
    const allSrcFiles: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(entry.name)) allSrcFiles.push(full);
      }
    };
    walk(path.join(ROOT, 'src'));

    const bannedPatterns: Array<{ label: string; regex: RegExp }> = [
      { label: 'native title= attribute', regex: /(?<!\.)\btitle\s*=\s*["'{]/ },
      { label: 'dangerouslySetInnerHTML', regex: /\bdangerouslySetInnerHTML\b/ },
      { label: 'innerHTML assignment', regex: /\.innerHTML\s*=/ },
      { label: 'outerHTML assignment', regex: /\.outerHTML\s*=/ },
      { label: 'document.write', regex: /\bdocument\.write\s*\(/ },
      { label: 'eval()', regex: /\beval\s*\(/ },
      { label: 'new Function', regex: /\bnew\s+Function\s*\(/ },
      { label: 'window.open', regex: /\bwindow\.open\s*\(/ },
      { label: 'window.alert', regex: /\bwindow\.alert\s*\(/ },
    ];

    for (const full of allSrcFiles) {
      const rel = path.relative(ROOT, full).replace(/\\/g, '/');
      const src = fs.readFileSync(full, 'utf8');
      for (const { label, regex } of bannedPatterns) {
        if (label === 'native title= attribute' && rel === 'src/lib/seo.ts') continue;
        if (label === 'native title= attribute' && src.match(regex)) {
          // Allow object property `title:` (never JSX `title=`)
          assert.ok(false, `${rel} contains disallowed ${label}`);
        } else if (label !== 'native title= attribute') {
          assert.doesNotMatch(src, regex, `${rel} contains disallowed ${label}`);
        }
      }
    }

    const pdfSrc = fs.readFileSync(path.join(ROOT, 'src/components/views/PortfolioPdfView.tsx'), 'utf8');
    assert.ok(!pdfSrc.includes('data-tooltip="Standby"'), 'Dead Standby tooltip still present in PortfolioPdfView');

    const netSrc = fs.readFileSync(path.join(ROOT, 'src/components/Projects3DNetwork.tsx'), 'utf8');
    assert.ok(netSrc.includes('mountEl.replaceChildren()'), 'Projects3DNetwork should use replaceChildren()');
    assert.ok(netSrc.includes('htmlEl.style.overflow = prevHtmlOverflow'), 'Projects3DNetwork scroll lock cleanup missing');
    assert.ok(netSrc.includes('window.removeEventListener(\'wheel\', preventBackgroundScroll)'), 'Projects3DNetwork wheel listener cleanup missing');
    assert.ok(netSrc.includes('let rafId = 0') && netSrc.includes('let timeoutId = 0'), 'Projects3DNetwork must separate rafId and timeoutId handle pools');

    // Strict section isolation for Resume PDF & Portfolio PPTX download studios
    const resumeSrc = fs.readFileSync(path.join(ROOT, 'src/components/views/ResumeView.tsx'), 'utf8');
    assert.ok(resumeSrc.includes('ResumeDownloadPanel'), 'ResumeView missing ResumeDownloadPanel');
    assert.ok(resumeSrc.includes('SmartTooltip'), 'ResumeView Download button must use SmartTooltip');
    assert.ok(!/data-tooltip="Download Resume PDF"/.test(resumeSrc), 'ResumeView must not hardcode static Download tooltip');
    assert.ok(!/PortfolioPptxDownloadPanel|pptx/i.test(resumeSrc), 'ResumeView must not contain PPTX UI');

    const portfolioSrc = fs.readFileSync(path.join(ROOT, 'src/components/views/PortfolioPdfView.tsx'), 'utf8');
    assert.ok(portfolioSrc.includes('PortfolioPptxDownloadPanel'), 'PortfolioPdfView missing PortfolioPptxDownloadPanel');
    assert.ok(portfolioSrc.includes('SmartTooltip'), 'PortfolioPdfView Download button must use SmartTooltip');
    assert.ok(!/data-tooltip="Download Portfolio PPTX"/.test(portfolioSrc), 'PortfolioPdfView must not hardcode static Download tooltip');
    assert.ok(!/ResumeDownloadPanel|lunaResumePdfGenerator/i.test(portfolioSrc), 'PortfolioPdfView must not contain Resume PDF UI');

    const chatSrc = fs.readFileSync(path.join(ROOT, 'src/components/PortfolioChatbot.tsx'), 'utf8');
    assert.ok(!/ResumeDownloadPanel|PortfolioPptxDownloadPanel|generate-document/i.test(chatSrc), 'Luna chatbot must not host document download UI');

    // Shared floating modal shell + full-website blur/lock verification
    const modalSrc = fs.readFileSync(path.join(ROOT, 'src/components/FloatingStudioModal.tsx'), 'utf8');
    assert.ok(modalSrc.includes('createPortal'), 'FloatingStudioModal must portal to document.body');
    assert.ok(modalSrc.includes("e.key === 'Escape'"), 'FloatingStudioModal must close on Escape');
    assert.ok(modalSrc.includes('rootEl.inert = true'), 'FloatingStudioModal must lock #root with inert');
    assert.ok(modalSrc.includes("dataset.studioOpen = 'true'"), 'FloatingStudioModal must trigger full-website blur');
    assert.ok(modalSrc.includes('unlockBackgroundWebsite'), 'FloatingStudioModal must restore background state on close');
    assert.ok(modalSrc.includes('onCloseRef') && modalSrc.includes('}, [isOpen]);'), 'FloatingStudioModal scroll-lock effect must depend only on [isOpen]');

    const headerSrc = fs.readFileSync(path.join(ROOT, 'src/components/Header.tsx'), 'utf8');
    assert.ok(headerSrc.includes('restoreFocusOnCloseRef'), 'Header must avoid refocusing Menu button when navigating to another section');

    assert.ok(portfolioSrc.includes('prefersReducedMotion') && portfolioSrc.includes('isTabHidden'), 'PortfolioPdfView must pause autoplay for reduced motion and hidden tabs');

    const resumePanelSrc = fs.readFileSync(path.join(ROOT, 'src/components/ResumeDownloadPanel.tsx'), 'utf8');
    assert.ok(resumePanelSrc.includes('FloatingStudioModal'), 'ResumeDownloadPanel must use shared FloatingStudioModal');
    assert.ok(resumePanelSrc.includes('ResumeScenePreview'), 'ResumeDownloadPanel must render exact ResumeScenePreview');
    assert.ok(/handleDownloadPdf[\s\S]*generateWebsiteResumePdf\s*\(/.test(resumePanelSrc), 'ResumeDownloadPanel must freshly generate PDF on download click');

    const pptxPanelSrc = fs.readFileSync(path.join(ROOT, 'src/components/PortfolioPptxDownloadPanel.tsx'), 'utf8');
    assert.ok(pptxPanelSrc.includes('FloatingStudioModal'), 'PortfolioPptxDownloadPanel must use shared FloatingStudioModal');
    assert.ok(pptxPanelSrc.includes('PortfolioSlideScenePreview'), 'PortfolioPptxDownloadPanel must render exact PortfolioSlideScenePreview');
    assert.ok(/handleDownloadPptx[\s\S]*generateWebsitePortfolioPptx\s*\(/.test(pptxPanelSrc), 'PortfolioPptxDownloadPanel must freshly generate PPTX on download click');

    const resumePdfSrc = fs.readFileSync(path.join(ROOT, 'src/lib/lunaResumePdfGenerator.ts'), 'utf8');
    assert.ok(resumePdfSrc.includes('pageCount !== 1'), 'Resume PDF generator must enforce exactly 1 page');
    assert.ok(resumePdfSrc.includes('generateWebsiteResumePdf'), 'Resume PDF generator must export generateWebsiteResumePdf');
    assert.ok(resumePdfSrc.includes('buildWebsiteResumeScene'), 'Resume PDF generator must use website broadsheet scene graph');
    assert.ok(resumePdfSrc.includes('captureLiveWebsiteResumeContent'), 'Resume PDF generator must read live resume content');
    assert.ok(resumePdfSrc.includes("cache: 'no-store'"), 'Resume PDF generator must fetch logo uncached');
    assert.ok(!resumePdfSrc.includes('cachedLogoCard'), 'Resume PDF generator must not cache logo card across exports');
    assert.ok(!/requestLunaGeneratedResume|\/api\/generate-document/.test(resumePdfSrc), 'Resume PDF generator must not call AI endpoints');
    assert.ok(!/requestLunaGeneratedResume|\/api\/generate-document/.test(resumePanelSrc), 'ResumeDownloadPanel must not invoke Luna AI generation');

    const resumeFontsSrc = fs.readFileSync(path.join(ROOT, 'src/lib/lunaPdfFonts.ts'), 'utf8');
    assert.ok(resumeFontsSrc.includes("cache: 'no-store'"), 'PDF font loader must fetch fonts uncached');
    assert.ok(!/cachedFontBundle|cachedSerifBundle/.test(resumeFontsSrc), 'PDF font loader must not keep stale module font caches');

    const resumeLayoutSrc = fs.readFileSync(path.join(ROOT, 'src/lib/lunaResumeLayout.ts'), 'utf8');
    assert.ok(resumeSrc.includes('getWebsiteResumeContent'), 'ResumeView must read from authoritative websiteResumeContent');
    assert.ok(resumeLayoutSrc.includes('websiteResumeContent'), 'lunaResumeLayout must read from authoritative websiteResumeContent');
    for (const hex of ['#F5F2EB', '#EC4186', '#111111']) {
      assert.ok(resumeLayoutSrc.includes(hex), `Resume layout missing website newspaper color ${hex}`);
    }

    const pptxGenSrc = fs.readFileSync(path.join(ROOT, 'src/lib/lunaPortfolioPptxGenerator.ts'), 'utf8');
    assert.ok(pptxGenSrc.includes('buildWebsitePortfolioSlideScenes'), 'Portfolio PPTX generator must use website slide scene graph');
    assert.ok(pptxGenSrc.includes('generateWebsitePortfolioPptx'), 'Portfolio PPTX generator must export generateWebsitePortfolioPptx');
    assert.ok(pptxGenSrc.includes('captureLiveWebsitePortfolioSlides'), 'Portfolio PPTX generator must read live portfolio slide content');
    assert.ok(pptxGenSrc.includes("cache: 'no-store'"), 'Portfolio PPTX generator must fetch watermark uncached');
    assert.ok(pptxGenSrc.includes("outputType: 'arraybuffer'"), 'Portfolio PPTX generator must construct Blob with explicit PPTX MIME type');
    assert.ok(pptxGenSrc.includes('application/vnd.openxmlformats-officedocument.presentationml.presentation'), 'Portfolio PPTX generator missing official PPTX MIME type');
    assert.ok(!/cachedBgDataUrl|cachedWatermarkPair/.test(pptxGenSrc), 'Portfolio PPTX generator must not keep stale image caches');
    assert.ok(!/requestLunaGeneratedPortfolio|\/api\/generate-document/.test(pptxGenSrc), 'Portfolio PPTX generator must not call AI endpoints');
    assert.ok(!/requestLunaGeneratedPortfolio|\/api\/generate-document/.test(pptxPanelSrc), 'PortfolioPptxDownloadPanel must not invoke Luna AI generation');
    assert.ok(pptxPanelSrc.includes('triggerPptxDownload'), 'PortfolioPptxDownloadPanel must use mobile-safe triggerPptxDownload');

    const slideLayoutSrc = fs.readFileSync(path.join(ROOT, 'src/lib/lunaPortfolioSlideLayout.ts'), 'utf8');
    assert.ok(portfolioSrc.includes('getWebsitePortfolioSlides'), 'PortfolioPdfView must read from authoritative websitePortfolioSlides');
    assert.ok(slideLayoutSrc.includes('getWebsitePortfolioSlides'), 'lunaPortfolioSlideLayout must read from authoritative websitePortfolioSlides');
    assert.ok(slideLayoutSrc.includes('TOTAL_WEBSITE_SLIDES = 13'), 'Slide layout must define exactly 13 website slides');
    for (const hex of ['#081C1D', '#FF3B30', '#C8FF00', '#EC4186']) {
      assert.ok(slideLayoutSrc.includes(hex), `Slide layout missing website palette color ${hex}`);
    }

    const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
    const cursorMounts = (appSrc.match(/<CursorGlow\b/g) || []).length;
    assert.equal(cursorMounts, 1, `Expected exactly 1 global <CursorGlow /> mount in App.tsx, found ${cursorMounts}`);

    const cursorSrc = fs.readFileSync(path.join(ROOT, 'src/components/CursorGlow.tsx'), 'utf8');
    assert.ok(cursorSrc.includes('createPortal'), 'CursorGlow must portal unified cursor to document.body above modals and blur');
    assert.ok(cursorSrc.includes('pointer-events-none'), 'CursorGlow decorative layers must be pointer-events-none');
    assert.ok(cursorSrc.includes('prefers-reduced-motion: reduce'), 'CursorGlow must respect reduced-motion preference');
    assert.ok(cursorSrc.includes("pointercancel"), 'CursorGlow must handle pointercancel to avoid stuck press state');
    assert.ok(!cursorSrc.includes('NATIVE_TEXT_SELECTOR'), 'CursorGlow must not hide completely on selectable text');
    assert.ok(!/cursor-energy-ripple|rippleRefs|trailRefs/.test(cursorSrc), 'CursorGlow must not spawn detached floating rings or ghost trail nodes');

    // Web App Manifest, icons, CSP-safe index.html, skip link, modals, and honeypot checks
    const manifestPath = path.join(ROOT, 'public/site.webmanifest');
    assert.ok(fs.existsSync(manifestPath), 'Missing public/site.webmanifest');
    const manifestJson = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
      icons?: Array<{ src?: string }>;
    };
    const manifestIconSrcs = (manifestJson.icons || []).map((i) => i.src || '');
    assert.ok(manifestIconSrcs.includes('/assets/icon-192x192.png'), 'site.webmanifest missing 192x192 icon');
    assert.ok(manifestIconSrcs.includes('/assets/icon-512x512.png'), 'site.webmanifest missing 512x512 icon');
    assert.ok(fs.existsSync(path.join(ROOT, 'public/assets/icon-192x192.png')), 'Missing public/assets/icon-192x192.png');
    assert.ok(fs.existsSync(path.join(ROOT, 'public/assets/icon-512x512.png')), 'Missing public/assets/icon-512x512.png');

    const indexHtmlSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    assert.ok(indexHtmlSrc.includes('<!-- SEO:HEAD:START -->'), 'index.html missing SEO head start marker');
    assert.ok(indexHtmlSrc.includes('<!-- SEO:HEAD:END -->'), 'index.html missing SEO head end marker');
    assert.ok(indexHtmlSrc.includes('/site.webmanifest'), 'index.html missing site.webmanifest link');
    assert.doesNotMatch(indexHtmlSrc, /\son(?:load|error|click)\s*=/i, 'index.html must not contain inline event handlers for strict CSP');

    assert.ok(appSrc.includes('Skip to main content'), 'App.tsx missing keyboard skip-to-content control');
    assert.ok(appSrc.includes('id="main-content"'), 'App.tsx missing #main-content target landmark');

    const lightboxSrc = fs.readFileSync(path.join(ROOT, 'src/components/ProjectLightbox.tsx'), 'utf8');
    assert.ok(lightboxSrc.includes('createPortal') && lightboxSrc.includes('rootEl.inert = true') && lightboxSrc.includes('onCloseRef'), 'ProjectLightbox modal hardening incomplete');

    const aboutModalSrc = fs.readFileSync(path.join(ROOT, 'src/components/AboutMeHighlightModal.tsx'), 'utf8');
    assert.ok(aboutModalSrc.includes('createPortal') && aboutModalSrc.includes('rootEl.inert = true') && aboutModalSrc.includes('onCloseRef'), 'AboutMeHighlightModal hardening incomplete');

    const contactViewSrc = fs.readFileSync(path.join(ROOT, 'src/components/views/ContactView.tsx'), 'utf8');
    assert.ok(
      contactViewSrc.includes('createPortal') &&
        contactViewSrc.includes('rootEl.inert = true') &&
        contactViewSrc.includes('addEventListener(\'keydown\', handleKeyDown, true)'),
      'ContactView Message modal must portal to document.body, lock #root with inert, and trap focus in capture phase'
    );

    const certsViewSrc = fs.readFileSync(path.join(ROOT, 'src/components/views/CertificationsView.tsx'), 'utf8');
    assert.ok(
      certsViewSrc.includes('createPortal') &&
        certsViewSrc.includes('rootEl.inert = true') &&
        certsViewSrc.includes('addEventListener(\'keydown\', handleKeyDown, true)'),
      'CertificationsView certificate lightbox must portal to document.body, lock #root with inert, and trap focus in capture phase'
    );

    assert.ok(
      headerSrc.includes("addEventListener('keydown', handleKeyDown, true)") &&
        headerSrc.includes('!menuDialogRef.current.contains(document.activeElement)'),
      'Header navigation drawer must trap focus in capture phase'
    );

    assert.ok(
      chatSrc.includes('launcherRef.current?.focus()'),
      'PortfolioChatbot must restore focus to launcher button when closed from inside chat'
    );

    assert.ok(
      netSrc.includes("addEventListener('webglcontextlost', handleWebglContextLost)") &&
        netSrc.includes("removeEventListener('webglcontextlost', handleWebglContextLost)"),
      'Projects3DNetwork must handle webglcontextlost and clean up its listener'
    );

    const seoSrc = fs.readFileSync(path.join(ROOT, 'src/lib/seo.ts'), 'utf8');
    const projectsDataSrc = fs.readFileSync(path.join(ROOT, 'src/data/projects.ts'), 'utf8');
    assert.ok(
      seoSrc.includes("from '../data/projects.ts'") &&
        seoSrc.includes("import type { FeatureId } from '../types/portfolio.ts'") &&
        projectsDataSrc.includes("import type {\n  CertificationTrack,") &&
        projectsDataSrc.includes("from '../types/portfolio.ts'") &&
        projectsDataSrc.includes("from './certificates.ts'"),
      'Server-imported TS files must use explicit .ts extensions and import type for Node v22 npm start compatibility'
    );
  });

  // 3. Server helper unit tests
  await runTest('livePortfolioAnalyzer resolves live 41 certs, 10 issuers, and GitHub URL', () => {
    const snapshot = buildLiveWebsiteSnapshot(null, new Date(), 'list all certificates and count');
    assert.ok(snapshot.includes('41'), 'Snapshot missing live cert count 41');
    assert.ok(snapshot.includes('10 issuers'), 'Snapshot missing live 10 issuers count');
    assert.ok(!snapshot.includes('VERIFIED_CERTIFICATES_COUNT'), 'Snapshot leaked literal constant name');
    assert.ok(snapshot.includes('https://github.com/sabarig0126'), 'Snapshot missing GitHub URL');
    assert.ok(snapshot.includes('TEDxSRIT'), 'Snapshot missing TEDxSRIT issuer');
    assert.ok(snapshot.includes('CraffixWeb'), 'Snapshot missing CraffixWeb issuer');
    assert.ok(snapshot.includes('E-Cell'), 'Snapshot missing E-Cell IIT Bombay issuer');
  });

  await runTest('extractClientIp respects trusted Express fallback IP and sanitizes headers', () => {
    const trusted = extractClientIp(
      { 'x-forwarded-for': '203.0.113.99, 10.0.0.1', 'x-real-ip': '198.51.100.5' },
      '127.0.0.1',
      true
    );
    assert.equal(trusted, '127.0.0.1');

    const fallbackRejected = extractClientIp(
      { 'x-forwarded-for': '192.0.2.1<script>, 10.0.0.1' },
      '10.20.30.40',
      false
    );
    assert.equal(fallbackRejected, '10.20.30.40');

    const validIpv4 = extractClientIp(
      { 'x-forwarded-for': '192.0.2.1, 10.0.0.1' },
      undefined,
      false
    );
    assert.equal(validIpv4, '192.0.2.1');
  });

  await runTest('sanitizeMessages, detectTurnLanguage, and evaluateMathExpression behave cleanly', () => {
    assert.equal(sanitizeMessages([]), null);
    assert.equal(sanitizeMessages([{ role: 'assistant', content: 'hi' }]), null);
    assert.equal(sanitizeMessages([{ role: 'user', content: 'Hello' }])?.length, 1);
    assert.equal(detectTurnLanguage('Vanakkam epdi irukinga'), 'tanglish');
    assert.equal(detectTurnLanguage('வணக்கம்'), 'tamil');
    assert.equal(detectTurnLanguage('What are his skills?'), 'english');
    const math = evaluateMathExpression('(12 + 8) * 3');
    assert.equal((math as { result?: number }).result, 60);
  });

  // 4. Live Server HTTP Route & API Tests
  const routes = [
    '/',
    '/achievements',
    '/skills',
    '/certifications',
    '/education',
    '/projects',
    '/resume',
    '/portfolio-deck',
    '/contact',
    '/privacy',
    '/terms',
    '/non-existent-route-check',
  ];

  await runTest('All SPA routes return HTTP 200 HTML shell with SEO meta, JSON-LD, and security headers', async () => {
    const expectedTitleSnippets: Record<string, string> = {
      '/': 'Sabarivasan G — AI &amp; Data Science Portfolio',
      '/achievements': 'Achievements — Sabarivasan G',
      '/skills': 'Technical Skills — Sabarivasan G',
      '/certifications': 'Certifications — Sabarivasan G',
      '/education': 'Education — Sabarivasan G',
      '/projects': 'Projects — Sabarivasan G',
      '/resume': 'Resume — Sabarivasan G',
      '/portfolio-deck': 'Portfolio Slides — Sabarivasan G',
      '/contact': 'Contact — Sabarivasan G',
      '/privacy': 'Privacy Policy — Sabarivasan G',
      '/terms': 'Terms &amp; Conditions — Sabarivasan G',
      '/non-existent-route-check': 'Page Not Found (404)',
    };

    for (const route of routes) {
      const res = await fetch(`${BASE_URL}${route}`);
      assert.equal(res.status, 200, `${route} returned ${res.status}`);
      const html = await res.text();
      assert.ok(html.includes('<div id="root">'), `${route} missing root element`);
      assert.ok(html.includes('<noscript>'), `${route} missing crawlable noscript fallback`);
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
      assert.equal(res.headers.get('permissions-policy'), 'camera=(), microphone=(), geolocation=()');
      assert.equal(res.headers.get('cross-origin-opener-policy'), 'same-origin-allow-popups');
      assert.equal(res.headers.get('cross-origin-resource-policy'), 'same-site');
      assert.equal(res.headers.get('x-powered-by'), null);

      const expectedTitle = expectedTitleSnippets[route];
      if (expectedTitle) {
        assert.ok(html.includes(expectedTitle), `${route} missing route-specific <title> snippet "${expectedTitle}"`);
      }

      if (route === '/non-existent-route-check') {
        assert.ok(html.includes('<meta name="robots" content="noindex, follow"'), '404 route must emit noindex, follow');
      } else {
        assert.ok(html.includes('<meta name="robots" content="index, follow"'), `${route} missing index, follow directive`);
        const expectedCanonicalSuffix = route === '/' ? '/' : route;
        assert.match(html, new RegExp(`<link rel="canonical" href="https?://[^"]+${expectedCanonicalSuffix.replace('/', '\\/')}"`));
      }

      const jsonLdMatch = html.match(/<script id="feature-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/);
      assert.ok(jsonLdMatch?.[1], `${route} missing JSON-LD block`);
      const parsedLd = JSON.parse(jsonLdMatch[1]) as { '@context'?: string; '@graph'?: unknown[] };
      assert.equal(parsedLd['@context'], 'https://schema.org');
      assert.ok(Array.isArray(parsedLd['@graph']) && parsedLd['@graph'].length >= 2, `${route} JSON-LD @graph incomplete`);
    }

    const slashRedirect = await fetch(`${BASE_URL}/skills/`, { redirect: 'manual' });
    assert.equal(slashRedirect.status, 301, 'Trailing slash route should return 301 canonical redirect');
    assert.equal(slashRedirect.headers.get('location'), '/skills');

    const manifestRes = await fetch(`${BASE_URL}/site.webmanifest`);
    assert.equal(manifestRes.status, 200);
    assert.match(manifestRes.headers.get('content-type') || '', /application\/manifest\+json/i);
  });

  await runTest('/robots.txt and /sitemap.xml return valid absolute HTTPS URLs and sanitize malicious Host headers', async () => {
    const expectedLocations = [
      'https://sabari-resume.vercel.app/',
      'https://sabari-resume.vercel.app/achievements',
      'https://sabari-resume.vercel.app/skills',
      'https://sabari-resume.vercel.app/certifications',
      'https://sabari-resume.vercel.app/education',
      'https://sabari-resume.vercel.app/projects',
      'https://sabari-resume.vercel.app/resume',
      'https://sabari-resume.vercel.app/portfolio-deck',
      'https://sabari-resume.vercel.app/contact',
      'https://sabari-resume.vercel.app/privacy',
      'https://sabari-resume.vercel.app/terms',
    ];

    const robots = await fetch(`${BASE_URL}/robots.txt`);
    assert.equal(robots.status, 200);
    const robotsTxt = await robots.text();
    assert.ok(robotsTxt.includes('Sitemap: https://sabari-resume.vercel.app/sitemap.xml'));
    assert.ok(robotsTxt.includes('Disallow: /404'));

    const staticRobotsTxt = fs.readFileSync(path.join(ROOT, 'public', 'robots.txt'), 'utf8');
    assert.ok(staticRobotsTxt.includes('Sitemap: https://sabari-resume.vercel.app/sitemap.xml'));

    const sitemap = await fetch(`${BASE_URL}/sitemap.xml`);
    assert.equal(sitemap.status, 200);
    assert.match(sitemap.headers.get('content-type') || '', /application\/xml|text\/xml/i);
    const xml = await sitemap.text();
    assert.ok(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
    const liveLocs = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
    assert.deepEqual(liveLocs, expectedLocations);
    assert.equal(new Set(liveLocs).size, 11);
    assert.equal((xml.match(/<lastmod>/g) || []).length, 11);

    const staticXml = fs.readFileSync(path.join(ROOT, 'public', 'sitemap.xml'), 'utf8');
    const staticLocs = Array.from(staticXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
    assert.deepEqual(staticLocs, expectedLocations);

    const distSitemapPath = path.join(ROOT, 'dist', 'sitemap.xml');
    if (fs.existsSync(distSitemapPath)) {
      const distXml = fs.readFileSync(distSitemapPath, 'utf8');
      const distLocs = Array.from(distXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
      assert.deepEqual(distLocs, expectedLocations);
    }

    const injectedSitemap = await rawHttpGet(
      '/sitemap.xml',
      'evil.com<script>alert(1)</script>'
    );
    assert.ok(!injectedSitemap.raw.includes('<script>'), 'Host header not sanitized in sitemap.xml');
    assert.ok(!injectedSitemap.raw.includes('evil.com'), 'Unsafe Host header reflected in sitemap.xml');

    const injectedRobots = await rawHttpGet(
      '/robots.txt',
      'evil.com\r\nX-Injected: yes'
    );
    assert.ok(!injectedRobots.raw.includes('X-Injected'), 'Unsafe Host header reflected in robots.txt');
  });

  await runTest('/api/health returns 200 JSON with security headers on GET and 405 on POST', async () => {
    const getRes = await fetch(`${BASE_URL}/api/health`);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.headers.get('cache-control'), 'no-store');
    assert.equal(getRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(getRes.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    const json = (await getRes.json()) as { ok?: boolean; endpoint?: string };
    assert.equal(json.ok, true);
    assert.equal(json.endpoint, '/api/chat');

    const postRes = await fetch(`${BASE_URL}/api/health`, { method: 'POST' });
    assert.equal(postRes.status, 405);
  });

  await runTest('/api/chat rejects GET (405), invalid JSON (400), empty payload (400), honeypot (400), spam links (400), oversized body (413)', async () => {
    const getRes = await fetch(`${BASE_URL}/api/chat`);
    assert.equal(getRes.status, 405);

    const badJson = await fetch(`${BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad json',
    });
    assert.equal(badJson.status, 400);

    const emptyMsg = await fetch(`${BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [] }),
    });
    assert.equal(emptyMsg.status, 400);

    const honeypot = await fetch(`${BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ website: 'http://spam.example', messages: [{ role: 'user', content: 'hi' }] }),
    });
    assert.equal(honeypot.status, 400);

    const spamLinks = await fetch(`${BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          {
            role: 'user',
            content: 'https://a.test https://b.test https://c.test https://d.test https://e.test',
          },
        ],
      }),
    });
    assert.equal(spamLinks.status, 400);

    const oversized = await fetch(`${BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'a'.repeat(110_000) }] }),
    });
    assert.equal(oversized.status, 413);
  });

  await runTest('/api/pptx-download enforces valid OOXML PPTX, exact MIME, and attachment Content-Disposition for desktop/mobile', async () => {
    const rejectBad = await fetch(`${BASE_URL}/api/pptx-download`, {
      method: 'POST',
      headers: {
        'Content-Type': PPTX_MIME_TYPE,
        'X-Pptx-Filename': 'fake.pptx',
      },
      body: Buffer.from('not-a-valid-pptx-archive'),
    });
    assert.equal(rejectBad.status, 400);

    const pptxResult = await generateWebsitePortfolioPptx({
      watermarkDataUrl: null,
      backgroundDataUrl: null,
    });
    assert.equal(pptxResult.slideCount, 13);
    assert.equal(pptxResult.filename, 'Sabarivasan_G_Portfolio_Website_Slides.pptx');
    assert.equal(pptxResult.blob.type, PPTX_MIME_TYPE);

    const rawBytes = Buffer.from(await pptxResult.blob.arrayBuffer());
    const stageRes = await fetch(`${BASE_URL}/api/pptx-download`, {
      method: 'POST',
      headers: {
        'Content-Type': PPTX_MIME_TYPE,
        'X-Pptx-Filename': pptxResult.filename,
      },
      body: rawBytes,
    });
    assert.equal(stageRes.status, 200);
    const staged = (await stageRes.json()) as {
      ok?: boolean;
      downloadUrl?: string;
      filename?: string;
      mimeType?: string;
    };
    assert.equal(staged.ok, true);
    assert.equal(staged.filename, 'Sabarivasan_G_Portfolio_Website_Slides.pptx');
    assert.equal(staged.mimeType, PPTX_MIME_TYPE);
    assert.ok(staged.downloadUrl?.startsWith('/api/pptx-download/'));

    const headRes = await fetch(`${BASE_URL}${staged.downloadUrl}`, {
      method: 'HEAD',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
      },
    });
    assert.equal(headRes.status, 200);
    assert.equal(headRes.headers.get('content-type'), PPTX_MIME_TYPE);
    assert.ok(
      headRes.headers.get('content-disposition')?.includes('attachment; filename="Sabarivasan_G_Portfolio_Website_Slides.pptx"')
    );
    assert.equal(headRes.headers.get('x-content-type-options'), 'nosniff');

    const getRes = await fetch(`${BASE_URL}${staged.downloadUrl}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
      },
    });
    assert.equal(getRes.status, 200);
    assert.equal(getRes.headers.get('content-type'), PPTX_MIME_TYPE);
    assert.ok(
      getRes.headers.get('content-disposition')?.includes('filename="Sabarivasan_G_Portfolio_Website_Slides.pptx"')
    );
    assert.equal(getRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(getRes.headers.get('content-encoding'), null);

    const downloadedBytes = Buffer.from(await getRes.arrayBuffer());
    assert.equal(Buffer.compare(rawBytes, downloadedBytes), 0, 'Downloaded PPTX bytes differ from generated PPTX');
  });

  // 5. Production bundle size report check (if dist/assets exists)
  await runTest('Production build dist/assets contains compiled JS and CSS bundles', () => {
    const assetsDir = path.join(ROOT, 'dist', 'assets');
    assert.ok(fs.existsSync(assetsDir), 'dist/assets directory missing');
    const files = fs.readdirSync(assetsDir);
    const jsFiles = files.filter((f) => f.endsWith('.js'));
    const cssFiles = files.filter((f) => f.endsWith('.css'));
    assert.ok(jsFiles.length > 0 && cssFiles.length > 0, 'Missing built JS or CSS assets');

    const totalJsKb = jsFiles.reduce((sum, f) => sum + fs.statSync(path.join(assetsDir, f)).size, 0) / 1024;
    const totalCssKb = cssFiles.reduce((sum, f) => sum + fs.statSync(path.join(assetsDir, f)).size, 0) / 1024;
    console.log(`      Bundle stats: ${jsFiles.length} JS chunks (${totalJsKb.toFixed(1)} KB raw), ${cssFiles.length} CSS file(s) (${totalCssKb.toFixed(1)} KB raw)`);
  });

  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;
  console.log(`\nSummary: ${passed} passed, ${failed} failed (${results.length} total)\n`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
