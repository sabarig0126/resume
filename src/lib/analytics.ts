import { FeatureId } from '../types/portfolio';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    plausible?: (eventName: string, options?: { u?: string; props?: Record<string, string> }) => void;
  }
}

const GA_MEASUREMENT_ID = (import.meta.env?.VITE_GA_MEASUREMENT_ID || '').trim();
const PLAUSIBLE_DOMAIN = (import.meta.env?.VITE_PLAUSIBLE_DOMAIN || '').trim();

let loadedProvider: 'none' | 'ga' | 'plausible' = 'none';

export function isAnalyticsConfigured(): boolean {
  return Boolean(GA_MEASUREMENT_ID || PLAUSIBLE_DOMAIN);
}

function isPrivacySignalActive(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & {
    globalPrivacyControl?: boolean;
    doNotTrack?: string | null;
  };
  const win = window as Window & { doNotTrack?: string };
  if (nav.globalPrivacyControl === true) return true;
  const dnt = nav.doNotTrack ?? win.doNotTrack ?? '';
  return dnt === '1' || dnt === 'yes';
}

function ensureGaLoaded(): void {
  if (loadedProvider !== 'none' || !GA_MEASUREMENT_ID || typeof document === 'undefined') {
    return;
  }
  loadedProvider = 'ga';
  window.dataLayer = window.dataLayer || [];
  window.gtag = (...args: unknown[]) => {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    anonymize_ip: true,
    send_page_view: false,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  script.id = 'consent-ga-script';
  document.head.appendChild(script);
}

function ensurePlausibleLoaded(): void {
  if (loadedProvider !== 'none' || !PLAUSIBLE_DOMAIN || typeof document === 'undefined') {
    return;
  }
  loadedProvider = 'plausible';
  const script = document.createElement('script');
  script.defer = true;
  script.setAttribute('data-domain', PLAUSIBLE_DOMAIN);
  script.src = 'https://plausible.io/js/script.manual.js';
  script.id = 'consent-plausible-script';
  document.head.appendChild(script);
}

let vitalsCleanup: (() => void) | null = null;

function dispatchWebVital(name: 'LCP' | 'CLS' | 'INP', value: number): void {
  if (!isAnalyticsConfigured() || isPrivacySignalActive()) return;
  const rounded = name === 'CLS' ? Math.round(value * 1000) / 1000 : Math.round(value);
  if (GA_MEASUREMENT_ID && typeof window.gtag === 'function') {
    window.gtag('event', name, {
      event_category: 'Web Vitals',
      value: rounded,
      non_interaction: true,
    });
  } else if (PLAUSIBLE_DOMAIN && typeof window.plausible === 'function') {
    window.plausible('Web Vitals', {
      props: { metric: name, value: String(rounded) },
    });
  }
}

function startWebVitalsTracking(): void {
  if (
    vitalsCleanup ||
    typeof window === 'undefined' ||
    typeof PerformanceObserver === 'undefined' ||
    !isAnalyticsConfigured() ||
    isPrivacySignalActive()
  ) {
    return;
  }

  let lcpValue = 0;
  let clsValue = 0;
  let clsSessionValue = 0;
  let clsSessionEntries: PerformanceEntry[] = [];
  let maxInpDuration = 0;
  let reported = false;

  const observers: PerformanceObserver[] = [];

  try {
    const lcpObs = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) lcpValue = last.startTime;
    });
    lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
    observers.push(lcpObs);
  } catch {
    // Unsupported browser
  }

  try {
    const clsObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<
        PerformanceEntry & { value?: number; hadRecentInput?: boolean }
      >) {
        if (entry.hadRecentInput || typeof entry.value !== 'number') continue;
        const firstEntry = clsSessionEntries[0];
        const prevEntry = clsSessionEntries[clsSessionEntries.length - 1];
        if (
          clsSessionValue > 0 &&
          prevEntry &&
          firstEntry &&
          entry.startTime - prevEntry.startTime < 1000 &&
          entry.startTime - firstEntry.startTime < 5000
        ) {
          clsSessionValue += entry.value;
          clsSessionEntries.push(entry);
        } else {
          clsSessionValue = entry.value;
          clsSessionEntries = [entry];
        }
        if (clsSessionValue > clsValue) {
          clsValue = clsSessionValue;
        }
      }
    });
    clsObs.observe({ type: 'layout-shift', buffered: true });
    observers.push(clsObs);
  } catch {
    // Unsupported browser
  }

  try {
    const inpObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<
        PerformanceEntry & { interactionId?: number }
      >) {
        if (entry.interactionId && entry.duration > maxInpDuration) {
          maxInpDuration = entry.duration;
        }
      }
    });
    inpObs.observe({
      type: 'event',
      buffered: true,
      durationThreshold: 40,
    } as PerformanceObserverInit);
    observers.push(inpObs);
  } catch {
    // Unsupported browser
  }

  const flushVitals = () => {
    if (reported) return;
    reported = true;
    if (lcpValue > 0) dispatchWebVital('LCP', lcpValue);
    if (clsValue > 0) dispatchWebVital('CLS', clsValue);
    if (maxInpDuration > 0) dispatchWebVital('INP', maxInpDuration);
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      flushVitals();
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange, { passive: true });
  window.addEventListener('pagehide', flushVitals, { passive: true });

  vitalsCleanup = () => {
    for (const obs of observers) {
      obs.disconnect();
    }
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('pagehide', flushVitals);
    vitalsCleanup = null;
  };
}

export function initializeAnalyticsWithConsent(analyticsAllowed: boolean): void {
  if (typeof window === 'undefined') return;
  if (!analyticsAllowed || isPrivacySignalActive()) {
    teardownAnalytics();
    return;
  }
  if (GA_MEASUREMENT_ID) {
    ensureGaLoaded();
  } else if (PLAUSIBLE_DOMAIN) {
    ensurePlausibleLoaded();
  }
  startWebVitalsTracking();
}

export function teardownAnalytics(): void {
  vitalsCleanup?.();
  if (typeof document === 'undefined') return;
  document.getElementById('consent-ga-script')?.remove();
  document.getElementById('consent-plausible-script')?.remove();
  if (typeof window !== 'undefined') {
    delete window.gtag;
    delete window.plausible;
  }
  loadedProvider = 'none';
}

export function trackConsentAwarePageView(
  feature: FeatureId,
  analyticsAllowed: boolean
): void {
  if (typeof window === 'undefined') return;
  if (!analyticsAllowed || isPrivacySignalActive() || feature === 'notFound') {
    return;
  }

  initializeAnalyticsWithConsent(true);

  const path = window.location.pathname + window.location.search;
  if (GA_MEASUREMENT_ID && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_title: document.title,
      page_path: path,
      page_location: window.location.href,
    });
  } else if (PLAUSIBLE_DOMAIN && typeof window.plausible === 'function') {
    window.plausible('pageview', {
      u: window.location.href,
      props: { section: feature },
    });
  }
}
