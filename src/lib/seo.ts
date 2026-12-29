import {
  ACADEMIC_SUBJECTS,
  CERTIFICATION_TRACKS,
  INITIAL_PORTFOLIO_ITEMS,
  PROFILE,
  TECHNICAL_SKILLS,
  VERIFIED_CERTIFICATES_COUNT,
  VERIFIED_ISSUER_COUNT,
  VERIFIED_PROJECTS,
} from '../data/projects.ts';
import type { FeatureId } from '../types/portfolio.ts';

export interface FeatureSeoMeta {
  title: string;
  description: string;
  keywords?: string;
  robots?: string;
  path: string;
}

export const SITE_NAME = 'Sabarivasan G Portfolio';

export const FEATURE_PATHS: Record<Exclude<FeatureId, 'notFound'>, string> = {
  overview: '/',
  achievements: '/achievements',
  skills: '/skills',
  certifications: '/certifications',
  education: '/education',
  projects: '/projects',
  resume: '/resume',
  portfolioPdf: '/portfolio-deck',
  contact: '/contact',
  privacy: '/privacy',
  terms: '/terms',
};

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

export function resolveRouteFeature(pathname: string): FeatureId {
  const normalizedPath = pathname
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();

  if (!normalizedPath || normalizedPath === 'index.html') {
    return 'overview';
  }
  return ROUTE_SEGMENTS[normalizedPath] ?? 'notFound';
}

export const FEATURE_SEO_META: Record<FeatureId, FeatureSeoMeta> = {
  overview: {
    title: 'Sabarivasan G — AI & Data Science Portfolio',
    description:
      'Official AI & Data Science portfolio of Sabarivasan G, B.Tech student at Sri Ramakrishna Institute of Technology skilled in Python, SQL, MongoDB, and MATLAB.',
    keywords:
      'Sabarivasan G Portfolio, Sabarivasan G Resume, AI and Data Science Student, Sri Ramakrishna Institute of Technology, Python, SQL, MongoDB, MATLAB',
    path: '/',
  },
  achievements: {
    title: 'Achievements — Sabarivasan G | AI & Data Science',
    description:
      'Achievements of Sabarivasan G: NPTEL IIT Madras Design Thinking Elite (63%), Smart India Hackathon, INNOVATHON 2026, E-Cell IIT Bombay Bootcamp, and TEDxSRIT.',
    keywords:
      'Sabarivasan G Achievements, NPTEL Design Thinking Elite, Smart India Hackathon, INNOVATHON 2026, E-Cell IIT Bombay, TEDxSRIT',
    path: '/achievements',
  },
  skills: {
    title: 'Technical Skills — Sabarivasan G | AI & Data Science',
    description:
      'Technical skills of Sabarivasan G covering Python, C, SQL, DBMS, MongoDB, MATLAB, Microsoft Excel, Data Analysis, AI Fundamentals, and Problem Solving.',
    keywords:
      'Python, C Programming, SQL, DBMS, MongoDB, MATLAB, Data Analysis, AI Fundamentals, Data Structures and Algorithms',
    path: '/skills',
  },
  certifications: {
    title: 'Certifications — Sabarivasan G | AI & Data Science',
    description: `Explore ${VERIFIED_CERTIFICATES_COUNT} verified certificates across ${VERIFIED_ISSUER_COUNT} organizations by Sabarivasan G, including MathWorks MATLAB, Infosys Springboard, MongoDB, IBM, and NPTEL IIT Madras.`,
    keywords:
      'Sabarivasan G Certifications, MathWorks MATLAB, Infosys Springboard Python, MongoDB, IBM Career Education, NPTEL IIT Madras, Simplilearn',
    path: '/certifications',
  },
  education: {
    title: 'Education — Sabarivasan G | B.Tech AI & Data Science',
    description:
      'Education of Sabarivasan G: 2nd-year B.Tech Artificial Intelligence & Data Science at SRIT Coimbatore, HSC (85.5%), SSLC (81%), and core AI coursework.',
    keywords:
      'B.Tech Artificial Intelligence and Data Science, Sri Ramakrishna Institute of Technology, Coimbatore, Academic Coursework, Python, DSA',
    path: '/education',
  },
  projects: {
    title: 'Projects — Sabarivasan G | AI & Data Science',
    description:
      'Projects by Sabarivasan G: Pearl AI (Personal AI assistant with Python Flask) and AGAMPANI (On-Demand Home Services Platform with FastAPI, PostgreSQL & Groq).',
    keywords:
      'Pearl AI, AGAMPANI, Sabarivasan G Projects, Python Flask, FastAPI, PostgreSQL, Groq, AI Student Projects',
    path: '/projects',
  },
  resume: {
    title: 'Resume — Sabarivasan G | AI & Data Science',
    description:
      'Single-page broadsheet resume of Sabarivasan G, B.Tech AI & Data Science student skilled in Python, C, SQL, MongoDB, MATLAB, and Data Analysis, with PDF export.',
    keywords:
      'Sabarivasan G Resume, AI Data Science Student Resume, B.Tech AI Resume, Coimbatore, Python SQL MATLAB Resume PDF',
    path: '/resume',
  },
  portfolioPdf: {
    title: 'Portfolio Slides — Sabarivasan G | AI & Data Science',
    description:
      'Browse the 13-slide portfolio presentation of Sabarivasan G covering education, technical skills, 41 certificates, projects, and contact details with PPTX export.',
    keywords:
      'Sabarivasan G Portfolio Presentation, 13 Slide Portfolio, AI Data Science Portfolio Deck, PPTX Export',
    path: '/portfolio-deck',
  },
  contact: {
    title: 'Contact — Sabarivasan G | AI & Data Science',
    description:
      'Contact Sabarivasan G, B.Tech AI & Data Science student in Coimbatore, via direct email, WhatsApp/mobile, LinkedIn, GitHub, or Calendly.',
    keywords: 'Contact Sabarivasan G, Coimbatore, GitHub sabarig0126, LinkedIn',
    path: '/contact',
  },
  privacy: {
    title: 'Privacy Policy — Sabarivasan G Portfolio',
    description:
      'Privacy Policy for Sabarivasan G portfolio website covering Web3Forms contact inquiries, Calendly scheduling, cookie consent, and Luna chat processing.',
    path: '/privacy',
  },
  terms: {
    title: 'Terms & Conditions — Sabarivasan G Portfolio',
    description:
      'Terms and Conditions for Sabarivasan G AI & Data Science portfolio website, downloadable resume materials, external links, and Luna chat.',
    path: '/terms',
  },
  notFound: {
    title: 'Page Not Found (404) — Sabarivasan G Portfolio',
    description:
      'Requested page not found on Sabarivasan G AI & Data Science Portfolio. Return to the main profile overview or browse portfolio sections.',
    robots: 'noindex, follow',
    path: '/404',
  },
};

const JSONLD_SCRIPT_ID = 'feature-jsonld';

function resolveEnvSiteUrl(): string {
  const metaEnv = (import.meta as { env?: Record<string, string | undefined> }).env;
  const raw = (metaEnv?.VITE_SITE_URL || metaEnv?.SITE_URL || '').trim().replace(/\/+$/, '');
  if (raw && /^https?:\/\//i.test(raw) && !raw.includes('*')) {
    try {
      return new URL(raw).origin;
    } catch {
      return '';
    }
  }
  return '';
}

export function resolveOrigin(explicitOrigin?: string): string {
  if (explicitOrigin) {
    const cleaned = explicitOrigin.trim().replace(/\/+$/, '');
    if (/^https?:\/\/[^\s"'<>]+$/i.test(cleaned)) {
      try {
        return new URL(cleaned).origin;
      } catch {
        // Fall through
      }
    }
  }
  const envOrigin = resolveEnvSiteUrl();
  if (envOrigin) return envOrigin;
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
}

function resolvePageUrl(
  activeFeature: FeatureId,
  explicitOrigin?: string,
  explicitPathname?: string
): string {
  const origin = resolveOrigin(explicitOrigin);
  const meta = FEATURE_SEO_META[activeFeature] ?? FEATURE_SEO_META.overview;
  const resolvedPath =
    activeFeature === 'notFound'
      ? explicitPathname || (typeof window !== 'undefined' ? window.location.pathname : '/404')
      : meta.path;
  return origin ? `${origin}${resolvedPath}` : resolvedPath;
}

function buildPersonAuthor(pageOrigin: string, explicitOrigin?: string) {
  const origin = resolveOrigin(explicitOrigin);
  const imageUrl = origin ? `${origin}/assets/og-preview.jpg` : '/assets/og-preview.jpg';
  return {
    '@type': 'Person',
    '@id': `${pageOrigin}#person`,
    name: PROFILE.name,
    givenName: 'Sabarivasan',
    familyName: 'G',
    jobTitle: 'B.Tech Artificial Intelligence & Data Science Student',
    description: PROFILE.aboutLead,
    email: `mailto:${PROFILE.email}`,
    image: imageUrl,
    sameAs: [PROFILE.linkedinUrl, PROFILE.githubUrl],
    url: pageOrigin,
    address: {
      '@type': 'PostalAddress',
      addressLocality: PROFILE.location,
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: PROFILE.college,
    },
    alumniOf: {
      '@type': 'EducationalOrganization',
      name: 'Thanappa Gounder Matric Higher Secondary School',
    },
    knowsAbout: TECHNICAL_SKILLS.flatMap((group) => group.items),
  };
}

export function buildFeatureJsonLd(
  activeFeature: FeatureId,
  explicitOrigin?: string,
  explicitPathname?: string
): Record<string, unknown> {
  const meta = FEATURE_SEO_META[activeFeature] ?? FEATURE_SEO_META.overview;
  const origin = resolveOrigin(explicitOrigin);
  const pageOrigin = origin ? `${origin}/` : '/';
  const pageUrl = resolvePageUrl(activeFeature, explicitOrigin, explicitPathname);
  const author = buildPersonAuthor(pageOrigin, explicitOrigin);
  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${pageOrigin}#website`,
    name: SITE_NAME,
    alternateName: "Sabarivasan's Portfolio",
    url: pageOrigin,
    inLanguage: 'en',
    publisher: { '@id': `${pageOrigin}#person` },
  };

  switch (activeFeature) {
    case 'achievements': {
      const achievementItems = INITIAL_PORTFOLIO_ITEMS.filter(
        (item) => item.category === 'Achievements'
      );
      return {
        '@context': 'https://schema.org',
        '@graph': [
          websiteNode,
          author,
          {
            '@type': 'CollectionPage',
            name: meta.title,
            description: meta.description,
            url: pageUrl,
            isPartOf: { '@id': `${pageOrigin}#website` },
            about: { '@id': `${pageOrigin}#person` },
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: achievementItems.length,
              itemListElement: achievementItems.map((item, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item: {
                  '@type': 'CreativeWork',
                  name: item.title,
                  description: item.details,
                  creator: { '@id': `${pageOrigin}#person` },
                  publisher: {
                    '@type': 'Organization',
                    name: item.organization,
                  },
                  about: item.specs.focusArea,
                  keywords: item.highlights.join(', '),
                },
              })),
            },
          },
        ],
      };
    }

    case 'skills': {
      const flatSkills = TECHNICAL_SKILLS.flatMap((group) => group.items);
      return {
        '@context': 'https://schema.org',
        '@graph': [
          websiteNode,
          {
            '@type': 'WebPage',
            name: meta.title,
            description: meta.description,
            url: pageUrl,
            isPartOf: { '@id': `${pageOrigin}#website` },
            mainEntity: {
              ...author,
              hasOccupation: {
                '@type': 'Occupation',
                name: 'Artificial Intelligence & Data Science Undergraduate',
                skills: flatSkills.join(', '),
              },
            },
          },
        ],
      };
    }

    case 'certifications': {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          websiteNode,
          author,
          {
            '@type': 'CollectionPage',
            name: meta.title,
            description: meta.description,
            url: pageUrl,
            isPartOf: { '@id': `${pageOrigin}#website` },
            about: { '@id': `${pageOrigin}#person` },
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: CERTIFICATION_TRACKS.length,
              itemListElement: CERTIFICATION_TRACKS.map((track, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item: {
                  '@type': 'EducationalOccupationalCredential',
                  name: `${track.provider} — ${track.category}`,
                  credentialCategory: track.category,
                  recognizedBy: {
                    '@type': 'Organization',
                    name: track.provider,
                  },
                  about: track.courses,
                },
              })),
            },
          },
        ],
      };
    }

    case 'education': {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          websiteNode,
          author,
          {
            '@type': 'WebPage',
            name: meta.title,
            description: meta.description,
            url: pageUrl,
            isPartOf: { '@id': `${pageOrigin}#website` },
            mainEntity: {
              '@type': 'EducationalOccupationalCredential',
              name: PROFILE.degree,
              credentialCategory: 'Bachelor of Technology',
              recognizedBy: {
                '@type': 'CollegeOrUniversity',
                name: PROFILE.college,
              },
              teaches: ACADEMIC_SUBJECTS,
              holder: { '@id': `${pageOrigin}#person` },
            },
          },
        ],
      };
    }

    case 'projects': {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          websiteNode,
          author,
          {
            '@type': 'CollectionPage',
            name: meta.title,
            description: meta.description,
            url: pageUrl,
            isPartOf: { '@id': `${pageOrigin}#website` },
            about: { '@id': `${pageOrigin}#person` },
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: VERIFIED_PROJECTS.length,
              itemListElement: VERIFIED_PROJECTS.map((project, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item: {
                  '@type': 'SoftwareApplication',
                  name: project.title,
                  applicationCategory: 'WebApplication',
                  operatingSystem: 'Web',
                  programmingLanguage: project.technology,
                  ...(project.githubUrl ? { codeRepository: project.githubUrl } : {}),
                  description: project.description,
                  ...(project.liveUrl ? { url: project.liveUrl } : {}),
                  creator: { '@id': `${pageOrigin}#person` },
                },
              })),
            },
          },
        ],
      };
    }

    case 'resume':
    case 'portfolioPdf': {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          websiteNode,
          author,
          {
            '@type': 'WebPage',
            name: meta.title,
            description: meta.description,
            url: pageUrl,
            isPartOf: { '@id': `${pageOrigin}#website` },
            about: { '@id': `${pageOrigin}#person` },
          },
        ],
      };
    }

    case 'contact': {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          websiteNode,
          {
            '@type': 'ContactPage',
            name: meta.title,
            description: meta.description,
            url: pageUrl,
            isPartOf: { '@id': `${pageOrigin}#website` },
            mainEntity: {
              ...author,
              homeLocation: {
                '@type': 'Place',
                name: `${PROFILE.location}, Tamil Nadu, India`,
              },
            },
          },
        ],
      };
    }

    case 'privacy':
    case 'terms':
    case 'notFound': {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          websiteNode,
          author,
          {
            '@type': 'WebPage',
            name: meta.title,
            description: meta.description,
            url: pageUrl,
            isPartOf: { '@id': `${pageOrigin}#website` },
            author: { '@id': `${pageOrigin}#person` },
          },
        ],
      };
    }

    case 'overview':
    default: {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          websiteNode,
          {
            '@type': 'ProfilePage',
            '@id': `${pageOrigin}#profile`,
            name: meta.title,
            description: meta.description,
            url: pageUrl,
            isPartOf: { '@id': `${pageOrigin}#website` },
            mainEntity: {
              ...author,
              hasCredential: [
                {
                  '@type': 'EducationalOccupationalCredential',
                  name: 'Design Thinking – A Primer (Elite, 63%)',
                  recognizedBy: {
                    '@type': 'Organization',
                    name: 'NPTEL – IIT Madras',
                  },
                },
              ],
            },
          },
        ],
      };
    }
  }
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function serializeJsonLdSafe(schema: Record<string, unknown>): string {
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}

function upsertMetaTag(
  attributeName: 'name' | 'property',
  attributeValue: string,
  content: string
): void {
  let meta = document.head.querySelector<HTMLMetaElement>(
    `meta[${attributeName}="${attributeValue}"]`
  );
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attributeName, attributeValue);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

function removeMetaTagIfPresent(attributeName: 'name' | 'property', attributeValue: string): void {
  document.head.querySelector(`meta[${attributeName}="${attributeValue}"]`)?.remove();
}

function upsertCanonicalLink(url: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function upsertJsonLdScript(schema: Record<string, unknown>): void {
  let script = document.head.querySelector<HTMLScriptElement>(
    `script#${JSONLD_SCRIPT_ID}[type="application/ld+json"]`
  );
  if (!script) {
    script = document.createElement('script');
    script.id = JSONLD_SCRIPT_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = serializeJsonLdSafe(schema);
}

export function updateFeatureSeo(activeFeature: FeatureId): void {
  if (typeof document === 'undefined') return;
  const meta = FEATURE_SEO_META[activeFeature] ?? FEATURE_SEO_META.overview;
  const pageUrl = resolvePageUrl(activeFeature);
  const origin = resolveOrigin();
  const ogImageUrl = origin ? `${origin}/assets/og-preview.jpg` : '/assets/og-preview.jpg';

  document.title = meta.title;
  upsertCanonicalLink(pageUrl);
  upsertMetaTag('name', 'description', meta.description);
  if (meta.keywords) {
    upsertMetaTag('name', 'keywords', meta.keywords);
  } else {
    removeMetaTagIfPresent('name', 'keywords');
  }
  upsertMetaTag('name', 'robots', meta.robots ?? 'index, follow');
  upsertMetaTag('property', 'og:site_name', SITE_NAME);
  upsertMetaTag('property', 'og:locale', 'en_IN');
  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', pageUrl);
  upsertMetaTag('property', 'og:image', ogImageUrl);
  upsertMetaTag('property', 'og:image:type', 'image/jpeg');
  if (ogImageUrl.startsWith('https://')) {
    upsertMetaTag('property', 'og:image:secure_url', ogImageUrl);
  } else {
    removeMetaTagIfPresent('property', 'og:image:secure_url');
  }
  upsertMetaTag('name', 'twitter:url', pageUrl);
  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
  upsertMetaTag('name', 'twitter:image', ogImageUrl);
  upsertJsonLdScript(buildFeatureJsonLd(activeFeature));
}

function buildCrawlableNoscriptFallback(feature: FeatureId): string {
  const meta = FEATURE_SEO_META[feature] ?? FEATURE_SEO_META.overview;
  const sections = [
    'Overview (/)',
    'Achievements (/achievements)',
    'Technical Skills (/skills)',
    'Certifications (/certifications)',
    'Education (/education)',
    'Projects (/projects)',
    'Resume (/resume)',
    'Portfolio Presentation (/portfolio-deck)',
    'Contact (/contact)',
  ];
  return `<noscript><section style="max-width:900px;margin:2rem auto;padding:1.5rem;font-family:system-ui,sans-serif;color:#FFFFFF;background:#081C1D;border:1px solid #23484B;border-radius:12px;"><h1>${escapeHtmlAttr(meta.title)}</h1><p>${escapeHtmlAttr(meta.description)}</p><h2>About ${escapeHtmlAttr(PROFILE.name)}</h2><p>${escapeHtmlAttr(PROFILE.aboutLead)}</p><p><strong>Education:</strong> ${escapeHtmlAttr(PROFILE.degree)} at ${escapeHtmlAttr(PROFILE.college)} (${escapeHtmlAttr(PROFILE.yearLabel)}).</p><p><strong>Verified Credentials:</strong> ${VERIFIED_CERTIFICATES_COUNT} certificates across ${VERIFIED_ISSUER_COUNT} issuing organizations.</p><p><strong>Projects:</strong> ${VERIFIED_PROJECTS.map((p) => escapeHtmlAttr(`${p.title} (${p.subtitle})`)).join(', ')}.</p><p><strong>Contact:</strong> ${escapeHtmlAttr(PROFILE.email)} | ${escapeHtmlAttr(PROFILE.location)}</p><h2>Portfolio Sections</h2><ul>${sections.map((s) => `<li>${escapeHtmlAttr(s)}</li>`).join('')}</ul></section></noscript>`;
}

/**
 * Server-side per-route HTML head & crawlable fallback injector.
 * Ensures search bots and social preview scrapers (WhatsApp, LinkedIn, Telegram, X, Facebook)
 * receive exact route-specific title, canonical URL, absolute og:image URL, robots directive, and JSON-LD.
 */
export function injectSeoIntoHtml(
  html: string,
  pathname: string,
  explicitOrigin: string,
  googleVerificationToken?: string
): string {
  const feature = resolveRouteFeature(pathname);
  const meta = FEATURE_SEO_META[feature] ?? FEATURE_SEO_META.overview;
  const pageUrl = resolvePageUrl(feature, explicitOrigin, pathname);
  const origin = resolveOrigin(explicitOrigin);
  const ogImageUrl = origin ? `${origin}/assets/og-preview.jpg` : '/assets/og-preview.jpg';
  const jsonLd = buildFeatureJsonLd(feature, explicitOrigin, pathname);
  const serializedJsonLd = serializeJsonLdSafe(jsonLd);
  const robotsValue = meta.robots ?? 'index, follow';

  const headBlock = [
    `    <title>${escapeHtmlAttr(meta.title)}</title>`,
    `    <meta name="description" content="${escapeHtmlAttr(meta.description)}" />`,
    ...(meta.keywords
      ? [`    <meta name="keywords" content="${escapeHtmlAttr(meta.keywords)}" />`]
      : []),
    `    <meta name="robots" content="${escapeHtmlAttr(robotsValue)}" />`,
    ...(googleVerificationToken?.trim()
      ? [
          `    <meta name="google-site-verification" content="${escapeHtmlAttr(googleVerificationToken.trim())}" />`,
        ]
      : []),
    `    <link rel="canonical" href="${escapeHtmlAttr(pageUrl)}" />`,
    `    <meta property="og:site_name" content="${escapeHtmlAttr(SITE_NAME)}" />`,
    `    <meta property="og:locale" content="en_IN" />`,
    `    <meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`,
    `    <meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:url" content="${escapeHtmlAttr(pageUrl)}" />`,
    `    <meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
    ...(ogImageUrl.startsWith('https://')
      ? [`    <meta property="og:image:secure_url" content="${escapeHtmlAttr(ogImageUrl)}" />`]
      : []),
    `    <meta property="og:image:type" content="image/jpeg" />`,
    `    <meta property="og:image:width" content="1200" />`,
    `    <meta property="og:image:height" content="630" />`,
    `    <meta property="og:image:alt" content="Sabarivasan G AI and Data Science Portfolio featuring PEARL AI branding" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:url" content="${escapeHtmlAttr(pageUrl)}" />`,
    `    <meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`,
    `    <meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
    `    <meta name="twitter:image:alt" content="Sabarivasan G AI and Data Science Portfolio featuring PEARL AI branding" />`,
    `    <script id="${JSONLD_SCRIPT_ID}" type="application/ld+json">${serializedJsonLd}</script>`,
  ].join('\n');

  let updated = html;
  const startMarker = '<!-- SEO:HEAD:START -->';
  const endMarker = '<!-- SEO:HEAD:END -->';
  const startIdx = updated.indexOf(startMarker);
  const endIdx = updated.indexOf(endMarker);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    updated = `${updated.slice(0, startIdx + startMarker.length)}\n${headBlock}\n    ${updated.slice(endIdx)}`;
  }

  updated = updated.replace(
    '<div id="root"></div>',
    `<div id="root"></div>\n    ${buildCrawlableNoscriptFallback(feature)}`
  );

  return updated;
}
