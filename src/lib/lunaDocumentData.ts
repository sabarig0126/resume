import {
  ACADEMIC_SUBJECTS,
  AREAS_OF_INTEREST,
  CERTIFICATION_TRACKS,
  HOBBIES,
  INITIAL_PORTFOLIO_ITEMS,
  PROFILE,
  PROOF_METRICS,
  SOFT_SKILLS,
  STRENGTHS,
  TECHNICAL_SKILLS,
  VERIFIED_CERTIFICATES_COUNT,
  VERIFIED_ISSUER_COUNT,
  VERIFIED_PROJECTS,
} from '../data/projects';

export const LUNA_TEMPLATE_THEME = {
  // Exact permanent "Created by Luna" template palette
  stripeLeftHex: '7C3AED',
  stripeRightHex: '06B6D4',
  navyBannerHex: '0A1736',
  navyDeepHex: '060F24',
  eyebrowCyanHex: '22D3EE',
  titleWhiteHex: 'FFFFFF',
  subtitleHex: 'CBD5E1',
  metaHex: '94A3B8',
  pageWhiteHex: 'FFFFFF',
  cardTintHex: 'F8FAFC',
  cardBorderHex: 'CBD5E1',
  ruleLightHex: 'E2E8F0',
  headingInkHex: '0F172A',
  bodyInkHex: '334155',
  mutedInkHex: '64748B',
  accentIndigoHex: '4F46E5',
  accentCyanHex: '0891B2',
  badgeBgHex: 'EEF2FF',
  badgeTextHex: '3730A3',
} as const;

export const LUNA_LOGO_PNG = '/assets/aistudio/luna-moon-logo.png';
export const LUNA_LOGO_WEBP_96 = '/assets/aistudio/luna-moon-logo-96.webp';

export interface ResumeProjectSummary {
  title: string;
  subtitle: string;
  status: string;
  tech: string;
  summary: string;
  highlights?: string[];
}

export interface ResumeExperienceItem {
  role: string;
  organization: string;
  period: string;
  highlights: string[];
}

export interface ResumeDocumentData {
  generatedAtIst: string;
  engineLabel: string;
  modelUsed?: string;
  professionalSummary: string;
  profile: typeof PROFILE;
  stats: Array<{ value: string; label: string }>;
  education: Array<{ title: string; institution: string; score: string }>;
  achievements: Array<{ title: string; detail: string }>;
  projects: ResumeProjectSummary[];
  relevantExperience: ResumeExperienceItem[];
  technicalSkills: Array<{ category: string; items: string }>;
  certifications: Array<{ provider: string; category: string; summary: string }>;
  academicSubjects: string[];
  softSkills: string[];
  strengths: string[];
  interests: string[];
  hobbies: string[];
  totalCertificates: number;
  totalIssuers: number;
  quote: string;
}

export interface PortfolioSlideItem {
  number: number;
  sectionTag: string;
  title: string;
  subtitle?: string;
  layout:
    | 'cover'
    | 'about'
    | 'objective'
    | 'education'
    | 'skills-grid'
    | 'two-col-list'
    | 'numbered-grid'
    | 'subjects'
    | 'certs-1'
    | 'certs-2'
    | 'achievements'
    | 'contact';
  bulletsLeft?: string[];
  bulletsRight?: string[];
  headingLeft?: string;
  headingRight?: string;
  cards?: Array<{ heading: string; lines: string[]; accent?: 'indigo' | 'cyan' }>;
  callout?: { label: string; text: string };
  kpis?: Array<{ value: string; label: string }>;
}

export interface PortfolioDeckData {
  generatedAtIst: string;
  engineLabel: string;
  modelUsed?: string;
  profile: typeof PROFILE;
  totalSlides: number;
  totalCertificates: number;
  totalIssuers: number;
  slides: PortfolioSlideItem[];
}

export function formatIstTimestamp(date: Date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date);
    return `${formatted.replace(/\bam\b/i, 'AM').replace(/\bpm\b/i, 'PM')} IST`;
  } catch {
    return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function buildLatestResumeData(now: Date = new Date()): ResumeDocumentData {
  const achievements = INITIAL_PORTFOLIO_ITEMS.filter(
    (item) => item.category === 'Achievements'
  ).map((item) => ({
    title: item.title,
    detail: item.summary,
  }));

  const projects: ResumeProjectSummary[] = [
    ...VERIFIED_PROJECTS.map((project) => ({
      title: project.title,
      subtitle: project.subtitle,
      status: project.status.replace(/^🚧\s*/, '').trim(),
      tech: project.technology,
      summary: project.description,
    })),
    {
      title: "AI Portfolio & Sabari's Luna",
      subtitle: 'Interactive Full-Stack Portfolio',
      status: 'Live Web App',
      tech: 'React, TypeScript, Express, Three.js, Groq API',
      summary: `Responsive portfolio showcasing ${VERIFIED_CERTIFICATES_COUNT} verified certificates across ${VERIFIED_ISSUER_COUNT} organizations with live Luna AI Q&A.`,
    },
  ];

  const stats = PROOF_METRICS.map((m) => ({
    value: m.value,
    label: m.label,
  }));

  return {
    generatedAtIst: formatIstTimestamp(now),
    engineLabel: 'Luna AI',
    professionalSummary: PROFILE.careerObjective,
    profile: PROFILE,
    stats,
    education: [
      {
        title: PROFILE.degree,
        institution: PROFILE.college,
        score: PROFILE.yearLabel.replace(/\s+Student$/i, ''),
      },
      {
        title: 'Higher Secondary (HSC)',
        institution: 'Thanappa Gounder Matric Higher Secondary School, Dharmapuri',
        score: '85.5%',
      },
      {
        title: 'SSLC Qualification',
        institution: 'Thanappa Gounder Matric Higher Secondary School, Dharmapuri',
        score: '81%',
      },
    ],
    achievements,
    projects,
    relevantExperience: [],
    technicalSkills: TECHNICAL_SKILLS.map((g) => ({
      category: g.category,
      items: g.items.join(' · '),
    })),
    certifications: CERTIFICATION_TRACKS.map((track) => ({
      provider: track.provider,
      category: track.category,
      summary: track.courses.join(', '),
    })),
    academicSubjects: [...ACADEMIC_SUBJECTS],
    softSkills: [...SOFT_SKILLS],
    strengths: [...STRENGTHS],
    interests: AREAS_OF_INTEREST.map((a) => a.label),
    hobbies: [...HOBBIES],
    totalCertificates: VERIFIED_CERTIFICATES_COUNT,
    totalIssuers: VERIFIED_ISSUER_COUNT,
    quote:
      'To strengthen my theoretical foundation and turn it into practical technical skills through continuous, hands-on learning.',
  };
}

export function buildLatestPortfolioDeckData(now: Date = new Date()): PortfolioDeckData {
  const certTracks = CERTIFICATION_TRACKS;
  const pearl = VERIFIED_PROJECTS.find((p) => p.id === 'pearl-ai');

  const slides: PortfolioSlideItem[] = [
    {
      number: 1,
      sectionTag: 'CREATED BY LUNA · PORTFOLIO PRESENTATION',
      title: 'Sabarivasan G — Portfolio',
      subtitle: `${PROFILE.degree} · ${PROFILE.college} (${PROFILE.yearLabel}, ${PROFILE.academicYear})`,
      layout: 'cover',
      kpis: [
        { value: String(VERIFIED_CERTIFICATES_COUNT), label: 'Verified Certificates' },
        { value: String(VERIFIED_ISSUER_COUNT), label: 'Organizations' },
        { value: '85.5%', label: 'HSC Score' },
        { value: '63%', label: 'NPTEL Elite' },
      ],
      callout: {
        label: 'Department',
        text: PROFILE.department,
      },
    },
    {
      number: 2,
      sectionTag: 'SLIDE 02 · PROFILE OVERVIEW',
      title: 'About Me',
      subtitle: 'Academic identity & verified background',
      layout: 'about',
      bulletsLeft: [
        PROFILE.aboutLead,
        'Focused on programming, data analysis, certified courses, and practical AI systems.',
      ],
      cards: [
        {
          heading: 'Personal Details',
          accent: 'indigo',
          lines: [
            `Name: ${PROFILE.name}`,
            `Department: Artificial Intelligence & Data Science`,
            `Year: ${PROFILE.yearLabel} (${PROFILE.academicYear})`,
            `College: ${PROFILE.college}`,
            `Location: ${PROFILE.location}`,
          ],
        },
      ],
    },
    {
      number: 3,
      sectionTag: 'SLIDE 03 · DIRECTION',
      title: 'Career Objective',
      subtitle: 'Long-term engineering & analytics goal',
      layout: 'objective',
      callout: {
        label: 'Official Career Objective',
        text: PROFILE.careerObjective,
      },
      cards: [
        {
          heading: 'Core Focus Pillars',
          accent: 'cyan',
          lines: [
            'Strong foundation in Python, C, SQL, MongoDB & Data Structures',
            'Statistical reasoning, Linear Algebra & MATLAB computing',
            'Hands-on AI development and continuous certified learning',
          ],
        },
      ],
    },
    {
      number: 4,
      sectionTag: 'SLIDE 04 · ACADEMICS',
      title: 'Educational Qualification',
      subtitle: 'Undergraduate program & school milestones',
      layout: 'education',
      cards: [
        {
          heading: 'Undergraduate Education',
          accent: 'indigo',
          lines: [
            `Degree: B.Tech`,
            `Department: Artificial Intelligence & Data Science`,
            `Institution: ${PROFILE.college}`,
            `Current Standing: ${PROFILE.yearLabel} (${PROFILE.academicYear})`,
          ],
        },
        {
          heading: 'School Education',
          accent: 'cyan',
          lines: [
            'Higher Secondary (HSC) — 85.5%',
            'Thanappa Gounder Matric Higher Secondary School, Dharmapuri',
            'SSLC Qualification — 81%',
            'Thanappa Gounder Matric Higher Secondary School, Dharmapuri',
          ],
        },
      ],
    },
    {
      number: 5,
      sectionTag: 'SLIDE 05 · CAPABILITIES',
      title: 'Technical Skills',
      subtitle: 'Languages, databases, tools & core knowledge',
      layout: 'skills-grid',
      cards: TECHNICAL_SKILLS.map((group, idx) => ({
        heading: group.category,
        accent: idx % 2 === 0 ? 'indigo' : 'cyan',
        lines: [...group.items],
      })),
    },
    {
      number: 6,
      sectionTag: 'SLIDE 06 · INTERPERSONAL',
      title: 'Soft Skills',
      subtitle: 'Collaboration, problem-solving & adaptability',
      layout: 'two-col-list',
      headingLeft: 'Core Strengths in Teams',
      headingRight: 'Work Habits & Growth',
      bulletsLeft: SOFT_SKILLS.slice(0, 4),
      bulletsRight: SOFT_SKILLS.slice(4),
    },
    {
      number: 7,
      sectionTag: 'SLIDE 07 · INTERESTS',
      title: 'Areas of Interest',
      subtitle: 'Key domains shaping learning & projects',
      layout: 'numbered-grid',
      bulletsLeft: AREAS_OF_INTEREST.map((a) => `${a.number}  ${a.label}`),
    },
    {
      number: 8,
      sectionTag: 'SLIDE 08 · COURSEWORK',
      title: 'Academic Learning',
      subtitle: 'B.Tech AI & Data Science core subjects',
      layout: 'subjects',
      bulletsLeft: [...ACADEMIC_SUBJECTS],
      callout: {
        label: 'Learning Goal',
        text: PROFILE.learningGoal,
      },
    },
    {
      number: 9,
      sectionTag: 'SLIDE 09 · VERIFIED CREDENTIALS (1/2)',
      title: 'Certifications & Technical Courses',
      subtitle: `${VERIFIED_CERTIFICATES_COUNT} verified certificates across ${VERIFIED_ISSUER_COUNT} organizations`,
      layout: 'certs-1',
      cards: [
        {
          heading: `1. ${certTracks[0].provider}`,
          accent: 'indigo',
          lines: [...certTracks[0].courses],
        },
        {
          heading: `2. ${certTracks[1].provider}`,
          accent: 'cyan',
          lines: [...certTracks[1].courses],
        },
        {
          heading: `3. ${certTracks[2].provider} (${certTracks[2].courses.length} Courses)`,
          accent: 'indigo',
          lines: [...certTracks[2].courses],
        },
      ],
    },
    {
      number: 10,
      sectionTag: 'SLIDE 10 · VERIFIED CREDENTIALS (2/2)',
      title: 'Technical Courses & Data Specializations',
      subtitle: 'Infosys Springboard, MongoDB, MathWorks, Simplilearn & Tech Mahindra',
      layout: 'certs-2',
      cards: [
        {
          heading: `4. Python & Data Science (Infosys)`,
          accent: 'indigo',
          lines: [...certTracks[3].courses],
        },
        {
          heading: `5. Databases, Systems & 7. Cybersecurity`,
          accent: 'cyan',
          lines: [
            'Project on MySQL · Unix Fundamentals · Ethical AI (Infosys)',
            'MongoDB: Basics, AI Agents, RAG, Vector Search & AI Data Strategy',
            'Simplilearn: Excel Macros/VBA, Database SQL, Business Analytics & ML Using Python',
            'Cybersecurity: Tech Mahindra Foundation (10 Hours)',
          ],
        },
        {
          heading: `6. Data Analysis (MathWorks)`,
          accent: 'indigo',
          lines: [...certTracks[5].courses],
        },
      ],
    },
    {
      number: 11,
      sectionTag: 'SLIDE 11 · MILESTONES',
      title: 'Achievements & Participation',
      subtitle: 'Verified recognitions, hackathons & applied builds',
      layout: 'achievements',
      cards: [
        {
          heading: 'NPTEL Elite Certification',
          accent: 'indigo',
          lines: ['Design Thinking – A Primer (Elite, 63%) · IIT Madras'],
        },
        {
          heading: 'TEDxSRIT Participation',
          accent: 'cyan',
          lines: ['1st Edition · Theme: “Human in the Loop” (Feb 24, 2026)'],
        },
        {
          heading: 'Technical Learning',
          accent: 'cyan',
          lines: [
            `${VERIFIED_CERTIFICATES_COUNT - 3} courses & 3 events across ${VERIFIED_ISSUER_COUNT} organizations`,
          ],
        },
        {
          heading: 'Entrepreneurship Bootcamp',
          accent: 'indigo',
          lines: ['Illuminate Bootcamp · E-Cell, IIT Bombay at SRIT (Oct 16, 2025)'],
        },
        {
          heading: 'Hackathons',
          accent: 'indigo',
          lines: ['SIH (Internal Round, SRIT) & INNOVATHON 2026 (Dec 21–22, 2026)'],
        },
        {
          heading: `Featured Build — ${pearl?.title ?? 'Pearl AI'}`,
          accent: 'cyan',
          lines: ['Personal AI Assistant · Basic Model (Flask, JS, SQLAlchemy, AI APIs)'],
        },
      ],
    },
    {
      number: 12,
      sectionTag: 'SLIDE 12 · PERSONAL PROFILE',
      title: 'Strengths & Hobbies',
      subtitle: 'Personal work ethic & creative curiosity',
      layout: 'two-col-list',
      headingLeft: 'My Strengths',
      headingRight: 'My Hobbies',
      bulletsLeft: [...STRENGTHS],
      bulletsRight: [...HOBBIES],
    },
    {
      number: 13,
      sectionTag: 'SLIDE 13 · THANK YOU',
      title: 'Thank You!',
      subtitle: `${PROFILE.name} · ${PROFILE.degree}`,
      layout: 'contact',
      cards: [
        {
          heading: 'Contact Details',
          accent: 'indigo',
          lines: [
            `Email: ${PROFILE.email}`,
            `Mobile: ${PROFILE.mobile}`,
            `Location: ${PROFILE.location}`,
            `GitHub: sabarig0126`,
            `LinkedIn: ${PROFILE.name}`,
          ],
        },
      ],
      callout: {
        label: 'Institution',
        text: `${PROFILE.college} · Academic Year ${PROFILE.academicYear}`,
      },
    },
  ];

  return {
    generatedAtIst: formatIstTimestamp(now),
    engineLabel: 'Luna AI',
    profile: PROFILE,
    totalSlides: slides.length,
    totalCertificates: VERIFIED_CERTIFICATES_COUNT,
    totalIssuers: VERIFIED_ISSUER_COUNT,
    slides,
  };
}

let cachedLunaLogoDataUrl: string | null = null;

export async function loadLunaLogoDataUrl(): Promise<string | null> {
  if (cachedLunaLogoDataUrl) return cachedLunaLogoDataUrl;
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return null;
  try {
    const res = await fetch(LUNA_LOGO_PNG);
    if (!res.ok) return null;
    const blob = await res.blob();
    const rawDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(new Error('Failed to read logo'));
      reader.readAsDataURL(blob);
    });
    if (!rawDataUrl) return null;

    // Optimize to a crisp 192x192 transparent PNG so 13-slide PPTX stays lightweight (~350 KB)
    const optimized = await new Promise<string>((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 192;
          const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || maxDim, img.naturalHeight || maxDim));
          const w = Math.max(1, Math.round((img.naturalWidth || maxDim) * scale));
          const h = Math.max(1, Math.round((img.naturalHeight || maxDim) * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    });

    cachedLunaLogoDataUrl = optimized;
    return optimized;
  } catch {
    return null;
  }
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const el = document.createElement('a');
  el.setAttribute('href', url);
  el.setAttribute('download', filename);
  el.style.display = 'none';
  document.body.appendChild(el);
  el.click();
  document.body.removeChild(el);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 4000);
}

const PPTX_MIME =
  'application/vnd.openxmlformats-officedocument.presentationml.presentation';

function triggerAnchorDownload(hrefUrl: string, filename: string): void {
  const el = document.createElement('a');
  el.setAttribute('href', hrefUrl);
  el.setAttribute('download', filename);
  el.setAttribute('rel', 'noopener noreferrer');
  el.style.display = 'none';
  document.body.appendChild(el);
  el.click();
  window.setTimeout(() => {
    if (el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }, 1500);
}

/**
 * Mobile Chrome & Android DownloadManager frequently convert client `blob:` ZIP-structured
 * downloads into `.zip` files. Staging the exact OOXML bytes on our Express attachment route
 * ensures real HTTP `Content-Type` + `Content-Disposition` + `nosniff` + `.pptx` URL path,
 * with a strictly typed `.pptx` Blob/File fallback if offline.
 */
export async function triggerPptxDownload(blob: Blob, filename: string): Promise<void> {
  const safeName = filename.toLowerCase().endsWith('.pptx')
    ? filename
    : `${filename.replace(/\.zip$/i, '')}.pptx`;

  const typedBlob =
    blob.type === PPTX_MIME
      ? blob
      : new Blob([blob], { type: PPTX_MIME });

  try {
    const buffer = await typedBlob.arrayBuffer();
    const res = await fetch('/api/pptx-download', {
      method: 'POST',
      headers: {
        'Content-Type': PPTX_MIME,
        'X-Pptx-Filename': safeName,
      },
      body: buffer,
    });

    if (res.ok) {
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        downloadUrl?: string;
        filename?: string;
      } | null;
      if (data?.ok && data.downloadUrl && data.downloadUrl.startsWith('/api/pptx-download/')) {
        triggerAnchorDownload(data.downloadUrl, data.filename || safeName);
        return;
      }
    }
  } catch {
    // Offline/static fallback below with enforced PowerPoint MIME type
  }

  const downloadable =
    typeof File === 'function'
      ? new File([typedBlob], safeName, { type: PPTX_MIME })
      : typedBlob;
  const blobUrl = URL.createObjectURL(downloadable);
  triggerAnchorDownload(blobUrl, safeName);
  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 60_000);
}

interface AiGenerateResponse<T> {
  ok: boolean;
  documentType?: 'resume' | 'portfolio';
  generatedAtIst?: string;
  engineLabel?: string;
  modelUsed?: string;
  content?: T;
  error?: string;
}

interface AiResumeContent {
  professionalSummary: string;
  stats: Array<{ value: string; label: string }>;
  education: Array<{ title: string; institution: string; score: string }>;
  technicalSkills: Array<{ category: string; items: string }>;
  projects: Array<{
    title: string;
    subtitle: string;
    status: string;
    tech: string;
    summary: string;
    highlights?: string[];
  }>;
  certifications: Array<{ provider: string; category: string; summary: string }>;
  achievements: Array<{ title: string; detail: string }>;
  relevantExperience: ResumeExperienceItem[];
  academicSubjects: string[];
  softSkills: string[];
  strengths: string[];
  interests: string[];
  hobbies: string[];
  quote: string;
}

interface AiPortfolioContent {
  slides: PortfolioSlideItem[];
}

export async function requestLunaGeneratedResume(): Promise<ResumeDocumentData> {
  const source = buildLatestResumeData(new Date());
  const sourcePayload = {
    profile: source.profile,
    stats: source.stats,
    education: source.education,
    technicalSkills: source.technicalSkills,
    projects: source.projects,
    relevantExperience: source.relevantExperience,
    certifications: source.certifications,
    achievements: source.achievements,
    academicSubjects: source.academicSubjects,
    softSkills: source.softSkills,
    strengths: source.strengths,
    interests: source.interests,
    hobbies: source.hobbies,
    totalCertificates: source.totalCertificates,
    totalIssuers: source.totalIssuers,
    quote: source.quote,
  };

  const res = await fetch('/api/generate-document', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      documentType: 'resume',
      sourceData: sourcePayload,
    }),
  });

  const payload = (await res.json().catch(() => null)) as AiGenerateResponse<AiResumeContent> | null;
  if (!res.ok || !payload?.ok || !payload.content) {
    throw new Error(
      payload?.error || `Luna AI Resume generation failed (HTTP ${res.status}). Please retry.`
    );
  }

  const c = payload.content;
  if (!c.professionalSummary || !Array.isArray(c.education) || !Array.isArray(c.projects)) {
    throw new Error('Luna AI returned incomplete Resume sections. Please retry.');
  }

  return {
    ...source,
    generatedAtIst: payload.generatedAtIst || source.generatedAtIst,
    engineLabel: payload.engineLabel || 'Luna AI',
    modelUsed: payload.modelUsed,
    professionalSummary: c.professionalSummary,
    stats: c.stats?.length ? c.stats : source.stats,
    education: c.education.length ? c.education : source.education,
    technicalSkills: c.technicalSkills?.length ? c.technicalSkills : source.technicalSkills,
    projects: c.projects.length ? c.projects : source.projects,
    certifications: c.certifications?.length ? c.certifications : source.certifications,
    achievements: c.achievements?.length ? c.achievements : source.achievements,
    relevantExperience: Array.isArray(c.relevantExperience) ? c.relevantExperience : [],
    academicSubjects: c.academicSubjects?.length ? c.academicSubjects : source.academicSubjects,
    softSkills: c.softSkills?.length ? c.softSkills : source.softSkills,
    strengths: c.strengths?.length ? c.strengths : source.strengths,
    interests: c.interests?.length ? c.interests : source.interests,
    hobbies: c.hobbies?.length ? c.hobbies : source.hobbies,
    quote: c.quote || source.quote,
  };
}

export async function requestLunaGeneratedPortfolio(): Promise<PortfolioDeckData> {
  const source = buildLatestPortfolioDeckData(new Date());
  const resumeSource = buildLatestResumeData(new Date());
  const sourcePayload = {
    profile: source.profile,
    totalCertificates: source.totalCertificates,
    totalIssuers: source.totalIssuers,
    stats: resumeSource.stats,
    education: resumeSource.education,
    technicalSkills: resumeSource.technicalSkills,
    projects: VERIFIED_PROJECTS.map((p) => ({
      title: p.title,
      subtitle: p.subtitle,
      status: p.status.replace(/^🚧\s*/, '').trim(),
      description: p.description,
      secondaryDescription: p.secondaryDescription,
      technology: p.technology,
      vision: p.vision,
      features: [...p.features],
    })),
    achievements: resumeSource.achievements,
    certifications: resumeSource.certifications,
    academicSubjects: resumeSource.academicSubjects,
    softSkills: resumeSource.softSkills,
    strengths: resumeSource.strengths,
    interests: resumeSource.interests,
    hobbies: resumeSource.hobbies,
  };

  const res = await fetch('/api/generate-document', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      documentType: 'portfolio',
      sourceData: sourcePayload,
    }),
  });

  const payload = (await res.json().catch(() => null)) as AiGenerateResponse<AiPortfolioContent> | null;
  if (!res.ok || !payload?.ok || !payload.content) {
    throw new Error(
      payload?.error || `Luna AI Portfolio generation failed (HTTP ${res.status}). Please retry.`
    );
  }

  const slides = payload.content.slides;
  if (!Array.isArray(slides) || slides.length !== 13) {
    throw new Error('Luna AI returned an unexpected slide count. Please retry.');
  }

  return {
    ...source,
    generatedAtIst: payload.generatedAtIst || source.generatedAtIst,
    engineLabel: payload.engineLabel || 'Luna AI',
    modelUsed: payload.modelUsed,
    totalSlides: slides.length,
    slides,
  };
}
