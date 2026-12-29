# Security Summary

- **Runtime & HTTP Header Hardening (`server.ts`, `vercel.json`)**:
  - Removed Express `X-Powered-By` header (`app.disable('x-powered-by')`) and enforced `trust proxy = 1` with `SAFE_HOST_RE` hostname sanitization before generating canonical URLs or HTTP-to-HTTPS 301 redirects.
  - Enforced `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, `Cross-Origin-Resource-Policy: same-site`, `Strict-Transport-Security` (HTTPS in production), and a production `Content-Security-Policy` (`default-src 'self'`, `object-src 'none'`, `base-uri 'self'`) without blocking legitimate iframe embedding in preview environments.
  - Eliminated the inline `onload="..."` handler on the Google Fonts `<link>` in `index.html` by moving activation to `src/main.tsx`, allowing strict script policies without inline script exceptions.
  - Added canonical trailing-slash normalization (`301`) with leading-slash collapse to block protocol-relative open redirects (`//evil.com/`).
- **XSS, DOM Sink & Structured Data Safety (`src/lib/seo.ts`, `src/`)**:
  - All route `<title>`, `<meta>`, `<link rel="canonical">`, and `<noscript>` values are escaped through `escapeHtmlAttr`, and Schema.org JSON-LD blocks escape `<` as `\u003c` (`serializeJsonLdSafe`) to eliminate `</script>` breakout vectors.
  - Verified zero uses of `dangerouslySetInnerHTML`, `.innerHTML`, `.outerHTML`, `document.write`, `eval()`, `new Function()`, `window.open()`, or `window.alert()` across `src/`.
- **API & Form Hardening (`server/groqChatService.ts`, `server/pptxDownloadService.ts`, `src/components/views/ContactView.tsx`)**:
  - `/api/chat` and `/api/generate-document` run strict schema validation, length limits, URL spam caps, rate limiting, and honeypot checks with secrets confined strictly to server-side `process.env`.
  - `/api/pptx-download` verifies OOXML archive signatures/structure, enforces `MAX_PPTX_UPLOAD_BYTES`, sets `Content-Disposition: attachment` with sanitized `.pptx` filename, and returns `X-Content-Type-Options: nosniff`.
  - `ContactView.tsx` enforces client field lengths and includes an active hidden `botcheck` honeypot checkbox (`tabIndex={-1}`, `aria-hidden="true"`).
- **Dependency Audit (`bun audit`)**:
  - `bun audit` identified 2 transitive high-severity advisories inside `pptxgenjs > image-size@1.2.1` (`GHSA-5p2g-fcmc-qvqq` JXL infinite loop and `GHSA-w3rx-r6r6-pgpr` HEIF/ICNS infinite loop). Neither `pptxgenjs` nor `image-size` is ever invoked on the backend server or against untrusted user files; the browser PPTX generator processes only static, bundled local PNG/WEBP portfolio assets.
- **Modal & Stacking-Context Isolation (`ContactView.tsx`, `CertificationsView.tsx`, `Header.tsx`, `PortfolioChatbot.tsx`, `Projects3DNetwork.tsx`)**:
  - Upgraded the Contact `"Message to Sabari"` modal and Certifications certificate lightbox to portal via `createPortal(..., document.body)`, escaping `<main className="relative z-10">` so `Header` (`z-30`), `CookieConsentBanner` (`z-30`), and the chatbot launcher (`z-40`) cannot paint above open modals.
  - Locked `#root` with `aria-hidden="true"` and `inert = true` while those dialogs are open (restoring `inert = false` before focus restoration), added capture-phase `Escape`/`Tab` focus containment (`Header.tsx` drawer included), restored focus to the Luna launcher when closing from inside the chatbot, and added a `webglcontextlost` handler in `Projects3DNetwork.tsx`.
- **Node v22 Native ESM Production Startup (`src/lib/seo.ts`, `src/data/projects.ts`)**:
  - Added explicit `.ts` extensions on relative ESM imports in the `server.ts` import graph (`src/lib/seo.ts`, `src/data/projects.ts`) so `npm start` (`node server.ts` on Node v22) resolves modules without `ERR_MODULE_NOT_FOUND`.

## PoC Verification

The security, runtime, and SEO invariants were verified directly against the running Express application (`http://127.0.0.1:3000`) via `scripts/audit-tests.ts`:

- **Host Header Injection / XML & Plaintext Escape Check**: Raw TCP `GET /sitemap.xml` with `Host: evil.com<script>alert(1)</script>` and `GET /robots.txt` with `Host: evil.com\r\nX-Injected: yes` are rejected by `sanitizeHostHeader()`, ensuring zero unescaped `<script>`, CRLF header injection, or spoofed origins appear in outputs.
- **Trailing-Slash Open Redirect Prevention**: `/skills/` returns `301 Location: /skills`, and leading slashes are normalized so `//evil.com/` cannot emit a protocol-relative `Location` header.
- **API Abuse & Payload Controls**: `/api/chat` returns `405` on `GET`, `400` on malformed JSON, empty messages, honeypot payloads (`website`), and `>4` URL spam payloads, and `413` on oversized bodies; `/api/pptx-download` rejects non-OOXML payloads with `400` and enforces exact `application/vnd.openxmlformats-officedocument.presentationml.presentation` MIME + `nosniff`.
- **Static Code, Modal Isolation & Node ESM Audit**: Automated workspace checks across `src/` verify zero dangerous HTML injection sinks (`dangerouslySetInnerHTML`, `.innerHTML`, `document.write`), strict `<a>` / `href` containment, `createPortal` + `inert` + capture-phase focus traps on modals, and Node v22 `.ts` ESM compatibility for `server.ts`.
