import type { ComponentType } from 'react';
import { FeatureId } from '../types/portfolio';

export const ROUTE_SEGMENTS: Record<string, FeatureId> = {
  '': 'overview',
  overview: 'overview',
  achievements: 'achievements',
  skills: 'skills',
  certifications: 'certifications',
  education: 'education',
  projects: 'projects',
  resume: 'resume',
  'portfolio-deck': 'portfolioPdf',
  portfoliopdf: 'portfolioPdf',
  portfolio: 'portfolioPdf',
  contact: 'contact',
  privacy: 'privacy',
  'privacy-policy': 'privacy',
  terms: 'terms',
  'terms-and-conditions': 'terms',
};

export function readFeatureFromLocation(): FeatureId {
  if (typeof window === 'undefined') return 'overview';

  const rawHash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (rawHash) {
    return ROUTE_SEGMENTS[rawHash] ?? 'notFound';
  }

  const normalizedPath = window.location.pathname
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();

  if (!normalizedPath || normalizedPath === 'index.html') {
    return 'overview';
  }

  return ROUTE_SEGMENTS[normalizedPath] ?? 'notFound';
}

export type SubrouteFeatureId = Exclude<FeatureId, 'overview'>;

const FEATURE_IMPORTERS: Record<SubrouteFeatureId, () => Promise<ComponentType<any>>> = {
  achievements: () =>
    import('../components/views/AchievementsView').then((m) => m.AchievementsView),
  skills: () =>
    import('../components/views/SkillsView').then((m) => m.SkillsView),
  certifications: () =>
    import('../components/views/CertificationsView').then((m) => m.CertificationsView),
  education: () =>
    import('../components/views/EducationView').then((m) => m.EducationView),
  projects: () =>
    import('../components/views/ProjectsView').then((m) => m.ProjectsView),
  resume: () =>
    import('../components/views/ResumeView').then((m) => m.ResumeView),
  portfolioPdf: () =>
    import('../components/views/PortfolioPdfView').then((m) => m.PortfolioPdfView),
  contact: () =>
    import('../components/views/ContactView').then((m) => m.ContactView),
  privacy: () =>
    import('../components/views/PrivacyPolicyView').then((m) => m.PrivacyPolicyView),
  terms: () =>
    import('../components/views/TermsView').then((m) => m.TermsView),
  notFound: () =>
    import('../components/views/NotFoundView').then((m) => m.NotFoundView),
};

const resolvedViewCache = new Map<SubrouteFeatureId, ComponentType<any>>();

export async function loadFeatureView(
  feature: SubrouteFeatureId
): Promise<{ default: ComponentType<any> }> {
  const cached = resolvedViewCache.get(feature);
  if (cached) {
    return { default: cached };
  }
  const comp = await FEATURE_IMPORTERS[feature]();
  resolvedViewCache.set(feature, comp);
  return { default: comp };
}

export function getResolvedFeatureView(
  feature: FeatureId
): ComponentType<any> | null {
  if (feature === 'overview') return null;
  return resolvedViewCache.get(feature) ?? null;
}

/**
 * Awaits the active subroute view chunk (already `<link rel="modulepreload">`ed by server.ts)
 * BEFORE initial React mount so direct subroutes commit header + view H1 together with zero Suspense waterfall.
 * Overview (`/`) resolves instantaneously without importing any subroute chunk.
 */
export async function preloadInitialFeatureView(): Promise<void> {
  const initialFeature = readFeatureFromLocation();
  if (initialFeature === 'overview') return;
  try {
    await loadFeatureView(initialFeature);
  } catch {
    // Allow App's lazyWithRetry + LazyErrorBoundary to handle retries cleanly if transient load failed
  }
}
