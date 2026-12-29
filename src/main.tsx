import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { preloadInitialFeatureView } from './lib/routeViews';

// Enforce HTTPS when deployed on non-local public domains accessed via plain HTTP
if (typeof window !== 'undefined' && window.location.protocol === 'http:') {
  const host = window.location.hostname.toLowerCase();
  const isLocalHost =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1';

  if (!isLocalHost) {
    window.location.replace(
      `https://${window.location.host}${window.location.pathname}${window.location.search}${window.location.hash}`
    );
  }
}

// Activate non-blocking Google Fonts stylesheet cleanly (CSP-safe without inline onload=)
const googleFontsLink = document.getElementById('google-fonts-stylesheet') as HTMLLinkElement | null;
if (googleFontsLink && googleFontsLink.media !== 'all') {
  googleFontsLink.media = 'all';
}

// Optional client-side Google Search Console verification token injection if configured
const gscToken = (import.meta.env.VITE_GOOGLE_SITE_VERIFICATION || '').trim();
if (gscToken && !document.head.querySelector('meta[name="google-site-verification"]')) {
  const meta = document.createElement('meta');
  meta.name = 'google-site-verification';
  meta.content = gscToken;
  document.head.appendChild(meta);
}

preloadInitialFeatureView().finally(() => {
  createRoot(document.getElementById('root')!).render(<App />);
});
