import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function normalizeVerificationToken(raw: string | undefined): string {
  if (!raw) return '';
  const cleaned = raw.replace(/[\r\n]/g, '').trim();
  if (!cleaned) return '';
  if (/^<meta\b/i.test(cleaned)) {
    const contentMatch = cleaned.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (contentMatch) {
      return (contentMatch[1] ?? contentMatch[2] ?? '').trim();
    }
  }
  return cleaned;
}

function googleSiteVerificationHtmlPlugin(token: string): Plugin {
  return {
    name: 'google-site-verification-html',
    transformIndexHtml(html) {
      if (!token) return html;
      const withoutExisting = html.replace(
        /[ \t]*<meta\s+name=["']google-site-verification["'][^>]*>\s*\n?/gi,
        ''
      );
      const metaTag = `    <meta name="google-site-verification" content="${escapeHtmlAttr(token)}" />`;
      const robotsTagRe = /([ \t]*<meta\s+name=["']robots["'][^>]*>)/i;
      if (robotsTagRe.test(withoutExisting)) {
        return withoutExisting.replace(robotsTagRe, `$1\n${metaTag}`);
      }
      return withoutExisting.replace('</head>', `${metaTag}\n  </head>`);
    },
  };
}

export default defineConfig(({mode}) => {
  const fileEnv = loadEnv(mode, process.cwd(), '');
  const googleVerificationToken = normalizeVerificationToken(
    process.env.GOOGLE_SITE_VERIFICATION ||
      process.env.VITE_GOOGLE_SITE_VERIFICATION ||
      fileEnv.GOOGLE_SITE_VERIFICATION ||
      fileEnv.VITE_GOOGLE_SITE_VERIFICATION
  );

  return {
    plugins: [
      react(),
      tailwindcss(),
      googleSiteVerificationHtmlPlugin(googleVerificationToken),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      manifest: true,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules\/(react|react-dom|scheduler)\//,
                priority: 30,
              },
              {
                name: 'three-core',
                test: /node_modules\/three\/build\/three\.core\.js/,
                priority: 29,
              },
              {
                name: 'three-vendor',
                test: /node_modules\/three\//,
                priority: 28,
              },
              {
                name: 'motion-vendor',
                test: /node_modules\/(motion|framer-motion)\//,
                priority: 25,
              },
              {
                name: 'icons-vendor',
                test: /node_modules\/lucide-react\//,
                priority: 20,
              },
            ],
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
