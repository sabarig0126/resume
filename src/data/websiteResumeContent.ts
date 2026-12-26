import {
  PROFILE,
  VERIFIED_CERTIFICATES_COUNT,
  VERIFIED_ISSUER_COUNT,
} from './projects';

export interface ResumeEducationItem {
  title: string;
  institution: string;
  score: string;
}

export interface ResumeLabeledItem {
  label: string;
  detail: string;
}

export interface ResumeSkillGroup {
  label: string;
  items: string;
}

export interface ResumeNavLink {
  feature: 'achievements' | 'certifications' | 'skills' | 'projects';
  label: string;
}

export interface ResumeSectionHeadings {
  educationEyebrow: string;
  educationHeading: string;
  achievementsEyebrow: string;
  achievementsHeading: string;
  projectsEyebrow: string;
  projectsHeading: string;
  certificationsEyebrow: string;
  certificationsHeading: string;
  learningEyebrow: string;
  learningHeading: string;
  channelsEyebrow: string;
  channelsHeading: string;
  statsEyebrow: string;
  statsHeading: string;
  skillsEyebrow: string;
  skillsHeading: string;
  traitsEyebrow: string;
  traitsHeading: string;
  quoteEyebrow: string;
  quoteHeading: string;
}

export interface ResumeCopy {
  datelineLeft: string;
  datelineRight: string;
  masthead: string;
  subtitle: string;
  leadEyebrow: string;
  leadHeadline: string;
  leadByline: string;
  careerObjectiveLabel: string;
  careerObjectiveText: string;
  academicFocusLabel: string;
  academicFocusText: string;
  logoAlt: string;
  logoCaption: string;
  portfolioSectionsNav: string;
  emailLabel: string;
  emailValue: string;
  phoneLabel: string;
  phoneValue: string;
  locationLabel: string;
  locationValue: string;
  githubLabel: string;
  githubHandle: string;
  linkedinLabel: string;
  linkedinValue: string;
  softSkillsLabel: string;
  strengthsLabel: string;
  interestsLabel: string;
  hobbiesLabel: string;
  quoteText: string;
  footerLeft: string;
  footerRight: string;
}

export interface WebsiteResumeContent {
  copy: ResumeCopy;
  headings: ResumeSectionHeadings;
  navLinks: ResumeNavLink[];
  education: ResumeEducationItem[];
  achievements: ResumeLabeledItem[];
  projects: ResumeLabeledItem[];
  certifications: ResumeLabeledItem[];
  academicLearningTopics: string[];
  editorialStats: string[];
  technicalSkillGroups: ResumeSkillGroup[];
  softSkills: string[];
  strengths: string[];
  interests: string[];
  hobbies: string[];
  logoSrc: string;
}

export const INTEREST_ITEMS = [
  'Artificial Intelligence',
  'Machine Learning',
  'Data Science',
  'Python',
  'Data Analytics',
  'Databases',
  'Math Computing',
  'Emerging Tech',
] as const;

export const SOFT_SKILL_ITEMS = [
  'Communication',
  'Problem-Solving',
  'Teamwork',
  'Time Management',
  'Critical Thinking',
  'Adaptability',
  'Quick Learning',
  'Self-Motivation',
] as const;

export const STRENGTH_ITEMS = [
  'Self-Motivated',
  'Hardworking',
  'Quick Learner',
  'Positive Attitude',
  'Adaptability',
  'Willingness to Learn',
] as const;

export const HOBBY_ITEMS = [
  'Exploring new technologies',
  'Learning programming',
  'Listening to music',
  'Improving technical knowledge',
  'Exploring new ideas',
] as const;

export const EDUCATION_ITEMS = [
  {
    title: 'B.Tech Artificial Intelligence & Data Science',
    institution: 'Sri Ramakrishna Institute of Technology',
    score: '2nd Year',
  },
  {
    title: 'Higher Secondary',
    institution: 'Thanappa Gounder Matric Higher Secondary School, Dharmapuri',
    score: '85.5%',
  },
  {
    title: 'SSLC',
    institution: 'Thanappa Gounder Matric Higher Secondary School, Dharmapuri',
    score: '81%',
  },
] as const;

export const ACHIEVEMENT_ITEMS = [
  {
    label: 'NPTEL Elite:',
    detail: 'Design Thinking – A Primer, IIT Madras (63%)',
  },
  {
    label: 'Smart India Hackathon:',
    detail: 'Internal round, college level (SRIT)',
  },
  {
    label: 'INNOVATHON 2026:',
    detail: 'Hackathon participant — CraffixWeb & Tekace, SRIT (Dec 21–22, 2026)',
  },
  {
    label: 'E-Cell, IIT Bombay:',
    detail: 'Illuminate Entrepreneurship Bootcamp (at SRIT)',
  },
  {
    label: 'TEDxSRIT:',
    detail: 'Participant, theme “Human in the Loop”',
  },
] as const;

export const PROJECT_HIGHLIGHTS = [
  {
    label: 'Pearl AI:',
    detail:
      'Personal AI assistant web app (Python/Flask, JS, SQLAlchemy, AI APIs) with auth, chat history & image generation',
  },
  {
    label: 'AGAMPANI:',
    detail:
      'On-demand home services platform (FastAPI, Neon PostgreSQL, Razorpay, Groq) — Coming Soon',
  },
  {
    label: 'AI Portfolio & Luna🌜:',
    detail:
      `Full-stack portfolio (React, TypeScript, Express, Groq API) with live search & ${VERIFIED_CERTIFICATES_COUNT} verified certificates`,
  },
] as const;

export const TECHNICAL_SKILL_GROUPS = [
  { label: 'Programming', items: 'Python · C' },
  { label: 'Databases', items: 'SQL · DBMS · MongoDB' },
  { label: 'Tools', items: 'MATLAB · Excel' },
  {
    label: 'Knowledge',
    items: 'Data Analysis · AI Fundamentals · DSA · Mathematical Computing',
  },
] as const;

export const CERTIFICATION_ITEMS = [
  {
    label: 'MATLAB MathWorks:',
    detail:
      'Onramp, Symbolic Math, Coder, Writing Functions, Linear Algebra, Vectors & Matrices, Statistics, Programming Constructs, Make & Manipulate Matrices, Desktop Tools & Troubleshooting Scripts',
  },
  {
    label: 'Python & Data Science (Infosys):',
    detail:
      'ML Bootcamp, Intro to Data Science, Data Science Foundation, Linear Algebra, Probability & Statistics, Statistical Inference, Probability Distribution',
  },
  {
    label: 'MongoDB & Databases:',
    detail:
      'MongoDB (Basics, AI Agents, RAG, Vector Search, AI Data Strategy), Project on MySQL',
  },
  {
    label: 'Data Analysis (MathWorks):',
    detail:
      'Analysis Techniques, Grouped Data, Subsets, Cleaning & Preparing Data, Tables',
  },
  {
    label: 'IBM Career Education:',
    detail: 'Clean Coding, DevOps, Agile & Design Thinking',
  },
  {
    label: 'Systems, AI & Security:',
    detail:
      'Unix Fundamentals, Ethical AI (Infosys), Excel Macros/VBA, SQL, Business Analytics & ML Using Python (Simplilearn), Cybersecurity (Tech Mahindra, 10 hrs)',
  },
] as const;

export const ACADEMIC_LEARNING_TOPICS = [
  'Programming Fundamentals',
  'Database Management Systems',
  'Data Structures and Algorithms',
  'Linear Algebra',
  'Probability and Statistics',
  'Python for Scientific Computing',
  'Fundamentals of AI',
  'Data Analysis Techniques',
] as const;

export const EDITORIAL_STATS = [
  `${VERIFIED_CERTIFICATES_COUNT} Verified Certificates (${VERIFIED_ISSUER_COUNT} Orgs)`,
  '85.5% Higher Secondary (HSC)',
  '63% NPTEL Elite (IIT Madras)',
  '81% SSLC Qualification',
] as const;

export const RESUME_NAV_LINKS: readonly ResumeNavLink[] = [
  { feature: 'achievements', label: 'Achievements' },
  { feature: 'certifications', label: 'Certificates' },
  { feature: 'skills', label: 'Skills' },
  { feature: 'projects', label: 'Projects' },
] as const;

export const RESUME_SECTION_HEADINGS: ResumeSectionHeadings = {
  educationEyebrow: 'ACADEMIC RECORD',
  educationHeading: 'EDUCATION',
  achievementsEyebrow: 'MILESTONES',
  achievementsHeading: 'ACHIEVEMENTS',
  projectsEyebrow: 'APPLIED BUILDS',
  projectsHeading: 'PROJECTS',
  certificationsEyebrow: 'VERIFIED TRAINING',
  certificationsHeading: 'CERTIFICATIONS & COURSES',
  learningEyebrow: 'COURSEWORK',
  learningHeading: 'ACADEMIC LEARNING',
  channelsEyebrow: 'PORTFOLIO SECTIONS',
  channelsHeading: 'RESUME & CHANNELS',
  statsEyebrow: 'STATS',
  statsHeading: 'BY THE NUMBERS',
  skillsEyebrow: 'CAPABILITIES',
  skillsHeading: 'TECHNICAL SKILLS',
  traitsEyebrow: 'PROFILE TRAITS',
  traitsHeading: 'STRENGTHS & INTERESTS',
  quoteEyebrow: 'QUOTE',
  quoteHeading: 'LEARNING PHILOSOPHY',
};

export const WEBSITE_RESUME_COPY: ResumeCopy = {
  datelineLeft: `${PROFILE.location}, ${PROFILE.academicYear}`,
  datelineRight: "Sabarivasan's Newspaper Resume",
  masthead: 'SABARIVASAN G',
  subtitle: `${PROFILE.degree} · ${PROFILE.college} · ${PROFILE.yearLabel}`,
  leadEyebrow: 'PORTFOLIO CHRONICLE',
  leadHeadline: 'AI & DATA SCIENCE STUDENT BUILDS TECHNICAL DEPTH',
  leadByline: `By ${PROFILE.name} | ${PROFILE.yearLabel} · ${PROFILE.location}`,
  careerObjectiveLabel: 'Career Objective:',
  careerObjectiveText: PROFILE.careerObjective,
  academicFocusLabel: 'Academic Focus:',
  academicFocusText: PROFILE.aboutLead,
  logoAlt: 'Sabarivasan G official portfolio app logo',
  logoCaption: 'Fig. 1 — Official Portfolio App Logo',
  portfolioSectionsNav: RESUME_NAV_LINKS.map((item) => item.label).join(' · '),
  emailLabel: 'Email:',
  emailValue: PROFILE.email,
  phoneLabel: 'Phone:',
  phoneValue: PROFILE.mobile,
  locationLabel: 'Location:',
  locationValue: PROFILE.location,
  githubLabel: 'GitHub:',
  githubHandle: 'sabarig0126',
  linkedinLabel: 'LinkedIn:',
  linkedinValue: PROFILE.name,
  softSkillsLabel: 'Soft Skills:',
  strengthsLabel: 'Strengths:',
  interestsLabel: 'Interests:',
  hobbiesLabel: 'Hobbies:',
  quoteText:
    '“To strengthen my theoretical foundation and turn it into practical technical skills through continuous, hands-on learning.”',
  footerLeft: `${PROFILE.name} · ${PROFILE.location} · ${PROFILE.degree}`,
  footerRight: 'Official Resume Edition',
};

export const PORTFOLIO_APP_LOGO_PNG = '/assets/portal-logo.png';

export function getWebsiteResumeContent(): WebsiteResumeContent {
  return {
    copy: { ...WEBSITE_RESUME_COPY },
    headings: { ...RESUME_SECTION_HEADINGS },
    navLinks: RESUME_NAV_LINKS.map((item) => ({ ...item })),
    education: EDUCATION_ITEMS.map((item) => ({ ...item })),
    achievements: ACHIEVEMENT_ITEMS.map((item) => ({ ...item })),
    projects: PROJECT_HIGHLIGHTS.map((item) => ({ ...item })),
    certifications: CERTIFICATION_ITEMS.map((item) => ({ ...item })),
    academicLearningTopics: [...ACADEMIC_LEARNING_TOPICS],
    editorialStats: [...EDITORIAL_STATS],
    technicalSkillGroups: TECHNICAL_SKILL_GROUPS.map((item) => ({ ...item })),
    softSkills: [...SOFT_SKILL_ITEMS],
    strengths: [...STRENGTH_ITEMS],
    interests: [...INTEREST_ITEMS],
    hobbies: [...HOBBY_ITEMS],
    logoSrc: PORTFOLIO_APP_LOGO_PNG,
  };
}

function isElementDisplayed(el: HTMLElement, root: ParentNode): boolean {
  if (typeof window === 'undefined') return true;
  let current: HTMLElement | null = el;
  while (current && current !== root) {
    const style = window.getComputedStyle(current);
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
    current = current.parentElement;
  }
  return true;
}

function readDomText(root: ParentNode, selector: string, fallback: string): string {
  const nodes = Array.from(root.querySelectorAll<HTMLElement>(selector));
  if (nodes.length === 0) return fallback;
  const visibleNode = nodes.find((el) => isElementDisplayed(el, root));
  const chosen = visibleNode ?? nodes[0];
  const raw = chosen.textContent?.replace(/\s+/g, ' ').trim();
  return raw || fallback;
}

function readDomList(
  root: ParentNode,
  selector: string,
  fallback: string[]
): string[] {
  const lists = Array.from(root.querySelectorAll<HTMLElement>(selector));
  if (lists.length === 0) return fallback;
  const activeList = lists.find((el) => isElementDisplayed(el, root)) ?? lists[0];
  const items = Array.from(activeList.querySelectorAll<HTMLElement>('[data-resume-item]'))
    .map((el) => el.textContent?.replace(/\s+/g, ' ').trim() ?? '')
    .filter(Boolean);
  return items.length > 0 ? items : fallback;
}

function readDomEducation(
  root: ParentNode,
  fallback: ResumeEducationItem[]
): ResumeEducationItem[] {
  const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-resume-edu-row]'));
  if (rows.length === 0) return fallback;
  const parsed = rows
    .map((row) => {
      const eduTitle =
        row.querySelector<HTMLElement>('[data-resume-edu-heading]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      const institution =
        row.querySelector<HTMLElement>('[data-resume-edu-institution]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      const score =
        row.querySelector<HTMLElement>('[data-resume-edu-score]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      return { title: eduTitle, institution, score };
    })
    .filter((item) => item.title || item.institution || item.score);
  return parsed.length > 0 ? parsed : fallback;
}

function readDomLabeledList(
  root: ParentNode,
  containerSelector: string,
  fallback: ResumeLabeledItem[]
): ResumeLabeledItem[] {
  const containers = Array.from(root.querySelectorAll<HTMLElement>(containerSelector));
  if (containers.length === 0) return fallback;
  const active = containers.find((el) => isElementDisplayed(el, root)) ?? containers[0];
  const rows = Array.from(active.querySelectorAll<HTMLElement>('[data-resume-labeled-row]'));
  if (rows.length === 0) return fallback;
  const parsed = rows
    .map((row) => {
      const label =
        row.querySelector<HTMLElement>('[data-resume-label]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      const detail =
        row.querySelector<HTMLElement>('[data-resume-detail]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      return { label, detail };
    })
    .filter((item) => item.label || item.detail);
  return parsed.length > 0 ? parsed : fallback;
}

function readDomSkills(
  root: ParentNode,
  fallback: ResumeSkillGroup[]
): ResumeSkillGroup[] {
  const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-resume-skill-row]'));
  if (rows.length === 0) return fallback;
  const parsed = rows
    .map((row) => {
      const rawLabel =
        row.querySelector<HTMLElement>('[data-resume-skill-label]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      const label = rawLabel.replace(/:$/, '').trim();
      const items =
        row.querySelector<HTMLElement>('[data-resume-skill-items]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      return { label, items };
    })
    .filter((item) => item.label || item.items);
  return parsed.length > 0 ? parsed : fallback;
}

function readDomTraitList(
  root: ParentNode,
  selector: string,
  fallback: string[]
): string[] {
  const el = root.querySelector<HTMLElement>(selector);
  if (!el) return fallback;
  const raw = el.textContent?.replace(/\s+/g, ' ').trim();
  if (!raw) return fallback;
  return raw
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Captures the live rendered Resume broadsheet content directly from the active DOM
 * when mounted, merged with the single authoritative data source (getWebsiteResumeContent).
 * Ensures BOTH data-source edits AND live DOM updates export identically on Download PDF click.
 */
export function captureLiveWebsiteResumeContent(): WebsiteResumeContent {
  const base = getWebsiteResumeContent();
  if (typeof document === 'undefined') return base;

  const article = document.querySelector<HTMLElement>(
    'article[data-resume-live-root="true"]'
  );
  if (!article) return base;

  const navNodes = Array.from(
    article.querySelectorAll<HTMLElement>('[data-resume-nav-label]')
  );
  const navLinks =
    navNodes.length > 0
      ? base.navLinks.map((item, idx) => ({
          ...item,
          label: navNodes[idx]?.textContent?.replace(/\s+/g, ' ').trim() || item.label,
        }))
      : base.navLinks;

  const logoImg = article.querySelector<HTMLImageElement>('img[data-resume-logo-img]');
  const liveLogoSrc = logoImg?.getAttribute('src')?.trim() || base.logoSrc;

  return {
    copy: {
      datelineLeft: readDomText(article, '[data-resume-field="datelineLeft"]', base.copy.datelineLeft),
      datelineRight: readDomText(article, '[data-resume-field="datelineRight"]', base.copy.datelineRight),
      masthead: readDomText(article, '[data-resume-field="masthead"]', base.copy.masthead),
      subtitle: readDomText(article, '[data-resume-field="subtitle"]', base.copy.subtitle),
      leadEyebrow: readDomText(article, '[data-resume-field="leadEyebrow"]', base.copy.leadEyebrow),
      leadHeadline: readDomText(article, '[data-resume-field="leadHeadline"]', base.copy.leadHeadline),
      leadByline: readDomText(article, '[data-resume-field="leadByline"]', base.copy.leadByline),
      careerObjectiveLabel: readDomText(
        article,
        '[data-resume-field="careerObjectiveLabel"]',
        base.copy.careerObjectiveLabel
      ),
      careerObjectiveText: readDomText(
        article,
        '[data-resume-field="careerObjectiveText"]',
        base.copy.careerObjectiveText
      ),
      academicFocusLabel: readDomText(
        article,
        '[data-resume-field="academicFocusLabel"]',
        base.copy.academicFocusLabel
      ),
      academicFocusText: readDomText(
        article,
        '[data-resume-field="academicFocusText"]',
        base.copy.academicFocusText
      ),
      logoAlt: logoImg?.getAttribute('alt')?.trim() || base.copy.logoAlt,
      logoCaption: readDomText(article, '[data-resume-field="logoCaption"]', base.copy.logoCaption),
      portfolioSectionsNav:
        navLinks.length > 0
          ? navLinks.map((n) => n.label).join(' · ')
          : base.copy.portfolioSectionsNav,
      emailLabel: readDomText(article, '[data-resume-field="emailLabel"]', base.copy.emailLabel),
      emailValue: readDomText(article, '[data-resume-field="emailValue"]', base.copy.emailValue),
      phoneLabel: readDomText(article, '[data-resume-field="phoneLabel"]', base.copy.phoneLabel),
      phoneValue: readDomText(article, '[data-resume-field="phoneValue"]', base.copy.phoneValue),
      locationLabel: readDomText(article, '[data-resume-field="locationLabel"]', base.copy.locationLabel),
      locationValue: readDomText(article, '[data-resume-field="locationValue"]', base.copy.locationValue),
      githubLabel: readDomText(article, '[data-resume-field="githubLabel"]', base.copy.githubLabel),
      githubHandle: readDomText(article, '[data-resume-field="githubHandle"]', base.copy.githubHandle),
      linkedinLabel: readDomText(article, '[data-resume-field="linkedinLabel"]', base.copy.linkedinLabel),
      linkedinValue: readDomText(article, '[data-resume-field="linkedinValue"]', base.copy.linkedinValue),
      softSkillsLabel: readDomText(article, '[data-resume-field="softSkillsLabel"]', base.copy.softSkillsLabel),
      strengthsLabel: readDomText(article, '[data-resume-field="strengthsLabel"]', base.copy.strengthsLabel),
      interestsLabel: readDomText(article, '[data-resume-field="interestsLabel"]', base.copy.interestsLabel),
      hobbiesLabel: readDomText(article, '[data-resume-field="hobbiesLabel"]', base.copy.hobbiesLabel),
      quoteText: readDomText(article, '[data-resume-field="quoteText"]', base.copy.quoteText),
      footerLeft: readDomText(article, '[data-resume-field="footerLeft"]', base.copy.footerLeft),
      footerRight: readDomText(article, '[data-resume-field="footerRight"]', base.copy.footerRight),
    },
    headings: {
      educationEyebrow: readDomText(article, '[data-resume-field="educationEyebrow"]', base.headings.educationEyebrow),
      educationHeading: readDomText(article, '[data-resume-field="educationHeading"]', base.headings.educationHeading),
      achievementsEyebrow: readDomText(
        article,
        '[data-resume-field="achievementsEyebrow"]',
        base.headings.achievementsEyebrow
      ),
      achievementsHeading: readDomText(
        article,
        '[data-resume-field="achievementsHeading"]',
        base.headings.achievementsHeading
      ),
      projectsEyebrow: readDomText(article, '[data-resume-field="projectsEyebrow"]', base.headings.projectsEyebrow),
      projectsHeading: readDomText(article, '[data-resume-field="projectsHeading"]', base.headings.projectsHeading),
      certificationsEyebrow: readDomText(
        article,
        '[data-resume-field="certificationsEyebrow"]',
        base.headings.certificationsEyebrow
      ),
      certificationsHeading: readDomText(
        article,
        '[data-resume-field="certificationsHeading"]',
        base.headings.certificationsHeading
      ),
      learningEyebrow: readDomText(article, '[data-resume-field="learningEyebrow"]', base.headings.learningEyebrow),
      learningHeading: readDomText(article, '[data-resume-field="learningHeading"]', base.headings.learningHeading),
      channelsEyebrow: readDomText(article, '[data-resume-field="channelsEyebrow"]', base.headings.channelsEyebrow),
      channelsHeading: readDomText(article, '[data-resume-field="channelsHeading"]', base.headings.channelsHeading),
      statsEyebrow: readDomText(article, '[data-resume-field="statsEyebrow"]', base.headings.statsEyebrow),
      statsHeading: readDomText(article, '[data-resume-field="statsHeading"]', base.headings.statsHeading),
      skillsEyebrow: readDomText(article, '[data-resume-field="skillsEyebrow"]', base.headings.skillsEyebrow),
      skillsHeading: readDomText(article, '[data-resume-field="skillsHeading"]', base.headings.skillsHeading),
      traitsEyebrow: readDomText(article, '[data-resume-field="traitsEyebrow"]', base.headings.traitsEyebrow),
      traitsHeading: readDomText(article, '[data-resume-field="traitsHeading"]', base.headings.traitsHeading),
      quoteEyebrow: readDomText(article, '[data-resume-field="quoteEyebrow"]', base.headings.quoteEyebrow),
      quoteHeading: readDomText(article, '[data-resume-field="quoteHeading"]', base.headings.quoteHeading),
    },
    navLinks,
    education: readDomEducation(article, base.education),
    achievements: readDomLabeledList(
      article,
      '[data-resume-list="achievements"]',
      base.achievements
    ),
    projects: readDomLabeledList(
      article,
      '[data-resume-list="projects"]',
      base.projects
    ),
    certifications: readDomLabeledList(
      article,
      '[data-resume-list="certifications"]',
      base.certifications
    ),
    academicLearningTopics: readDomList(
      article,
      '[data-resume-list="academicLearning"]',
      base.academicLearningTopics
    ),
    editorialStats: readDomList(
      article,
      '[data-resume-list="editorialStats"]',
      base.editorialStats
    ),
    technicalSkillGroups: readDomSkills(article, base.technicalSkillGroups),
    softSkills: readDomTraitList(article, '[data-resume-traits="softSkills"]', base.softSkills),
    strengths: readDomTraitList(article, '[data-resume-traits="strengths"]', base.strengths),
    interests: readDomTraitList(article, '[data-resume-traits="interests"]', base.interests),
    hobbies: readDomTraitList(article, '[data-resume-traits="hobbies"]', base.hobbies),
    logoSrc: liveLogoSrc,
  };
}
