import { useCallback, useLayoutEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  PROFILE,
  RESUME_PDF_PATH,
  VERIFIED_CERTIFICATES_COUNT,
  VERIFIED_ISSUER_COUNT,
} from '../../data/projects';
import { FeatureId } from '../../types/portfolio';
import { Reference3DIcon } from '../Reference3DIcon';
import { ResilientImage } from '../ResilientImage';

interface ResumeViewProps {
  onNavigateFeature?: (feature: FeatureId) => void;
}

const INTEREST_ITEMS = [
  'Artificial Intelligence',
  'Machine Learning',
  'Data Science',
  'Python',
  'Data Analytics',
  'Databases',
  'Math Computing',
  'Emerging Tech',
] as const;

const SOFT_SKILL_ITEMS = [
  'Communication',
  'Problem-Solving',
  'Teamwork',
  'Time Management',
  'Critical Thinking',
  'Adaptability',
  'Quick Learning',
  'Self-Motivation',
] as const;

const STRENGTH_ITEMS = [
  'Self-Motivated',
  'Hardworking',
  'Quick Learner',
  'Positive Attitude',
  'Adaptability',
  'Willingness to Learn',
] as const;

const HOBBY_ITEMS = [
  'Exploring new technologies',
  'Learning programming',
  'Listening to music',
  'Improving technical knowledge',
  'Exploring new ideas',
] as const;

const EDUCATION_ITEMS = [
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

const ACHIEVEMENT_ITEMS = [
  {
    label: 'NPTEL Elite:',
    detail: 'Design Thinking – A Primer, IIT Madras (63%)',
  },
  {
    label: 'E-Cell, IIT Bombay:',
    detail: 'Illuminate Entrepreneurship Bootcamp (at SRIT)',
  },
  {
    label: 'TEDxSRIT:',
    detail: 'Participant, theme “Human in the Loop”',
  },
  {
    label: 'Smart India Hackathon:',
    detail: 'Internal round, college level',
  },
] as const;

const TECHNICAL_SKILL_GROUPS = [
  { label: 'Programming', items: 'Python · C' },
  { label: 'Databases', items: 'SQL · DBMS · MongoDB' },
  { label: 'Tools', items: 'MATLAB · Excel' },
  {
    label: 'Knowledge',
    items: 'Data Analysis · AI Fundamentals · DSA · Mathematical Computing',
  },
] as const;

const CERTIFICATION_ITEMS = [
  {
    label: 'MATLAB MathWorks:',
    detail:
      'Onramp, Symbolic Math, Coder, Writing Functions, Linear Algebra, Vectors & Matrices, Statistics',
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
      'Unix Fundamentals, Ethical AI (Infosys), Excel Macros & VBA (Simplilearn), Cybersecurity (Tech Mahindra, 10 hrs)',
  },
] as const;

const ACADEMIC_LEARNING_TOPICS = [
  'Programming Fundamentals',
  'Database Management Systems',
  'Data Structures and Algorithms',
  'Linear Algebra',
  'Probability and Statistics',
  'Python for Scientific Computing',
  'Fundamentals of AI',
  'Data Analysis Techniques',
] as const;

const EDITORIAL_STATS = [
  `${VERIFIED_CERTIFICATES_COUNT} Verified Certificates (${VERIFIED_ISSUER_COUNT} Orgs)`,
  '85.5% Higher Secondary (HSC)',
  '63% NPTEL Elite (IIT Madras)',
  '81% SSLC Qualification',
] as const;

const FEATURE_PHOTO_URL =
  '/assets/aistudio/Watercolor_Dog-Filter_Group_Selfie_a2b3ea92.webp';

export function ResumeView({ onNavigateFeature }: ResumeViewProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const topBarRef = useRef<HTMLDivElement | null>(null);
  const deskRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const paperRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);

  const fitSingleScreen = useCallback(() => {
    const section = sectionRef.current;
    const desk = deskRef.current;
    const stage = stageRef.current;
    const paper = paperRef.current;
    if (!section || !desk || !stage || !paper || typeof window === 'undefined') {
      return;
    }

    // Reset dynamic variables before measuring natural dimensions
    desk.style.removeProperty('--desk-h');
    stage.style.removeProperty('--paper-scale');
    stage.style.removeProperty('--paper-w');
    stage.style.removeProperty('--paper-h');
    stage.style.removeProperty('--paper-natural-w');

    const headerEl = document.querySelector('header');
    const footerEl = document.querySelector('footer');
    const headerH = headerEl ? headerEl.getBoundingClientRect().height : 72;
    const footerH = footerEl ? footerEl.getBoundingClientRect().height : 64;
    const winH = window.visualViewport?.height ?? window.innerHeight;

    const sectionStyle = window.getComputedStyle(section);
    const padY =
      (parseFloat(sectionStyle.paddingTop) || 0) +
      (parseFloat(sectionStyle.paddingBottom) || 0);

    const topBarRect = topBarRef.current?.getBoundingClientRect();
    const topBarStyle = topBarRef.current
      ? window.getComputedStyle(topBarRef.current)
      : null;
    const topBarTotalH =
      (topBarRect?.height ?? 38) +
      (topBarStyle ? parseFloat(topBarStyle.marginBottom) || 0 : 0);

    const availableDeskH = Math.max(
      260,
      Math.floor(winH - headerH - footerH - padY - topBarTotalH - 4)
    );

    desk.style.setProperty('--desk-h', `${availableDeskH}px`);

    const deskStyle = window.getComputedStyle(desk);
    const availW = Math.max(
      260,
      desk.clientWidth -
        (parseFloat(deskStyle.paddingLeft) || 0) -
        (parseFloat(deskStyle.paddingRight) || 0)
    );
    const availH = Math.max(
      220,
      availableDeskH -
        (parseFloat(deskStyle.paddingTop) || 0) -
        (parseFloat(deskStyle.paddingBottom) || 0)
    );

    const naturalW = paper.offsetWidth;
    const naturalH = paper.offsetHeight;
    if (naturalW <= 0 || naturalH <= 0) return;

    const tiltPadX = window.innerWidth >= 640 ? 18 : 10;
    const tiltPadY = window.innerWidth >= 640 ? 14 : 10;

    // Only apply proportional scaling if content would overflow available single-screen bounds
    const scale = Math.min(
      1,
      Math.max(0.4, (availW - tiltPadX) / naturalW),
      Math.max(0.4, (availH - tiltPadY) / naturalH)
    );

    stage.style.setProperty('--paper-natural-w', `${naturalW}px`);
    stage.style.setProperty('--paper-scale', scale.toFixed(4));
    stage.style.setProperty('--paper-w', `${Math.ceil(naturalW * scale)}px`);
    stage.style.setProperty('--paper-h', `${Math.ceil(naturalH * scale)}px`);
  }, []);

  const scheduleFit = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      fitSingleScreen();
    });
  }, [fitSingleScreen]);

  useLayoutEffect(() => {
    fitSingleScreen();

    const handleResize = () => scheduleFit();
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });
    window.visualViewport?.addEventListener('resize', handleResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      if (sectionRef.current) observer.observe(sectionRef.current);
      const headerEl = document.querySelector('header');
      const footerEl = document.querySelector('footer');
      if (headerEl) observer.observe(headerEl);
      if (footerEl) observer.observe(footerEl);
    }

    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) scheduleFit();
    });

    return () => {
      cancelled = true;
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [fitSingleScreen, scheduleFit]);

  return (
    <section
      ref={sectionRef}
      className="mx-auto flex w-full max-w-[1580px] flex-1 flex-col overflow-hidden px-2 py-1.5 sm:px-4 sm:py-2 lg:px-6"
    >
      {/* Top Section Header & Official Resume PDF Action */}
      <div
        ref={topBarRef}
        className="mb-1.5 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/25 pb-1.5"
      >
        <p className="font-kalam text-xs text-[#FFE8DD] tabular-nums">
          07 · Official Resume
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={RESUME_PDF_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className="touch-press inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/45 bg-white/18 px-3 py-1 font-kalam text-xs font-semibold text-[#FFFFFF] transition-colors duration-200 hover:border-[#E0AD9B] hover:bg-[#E0AD9B]/25 whitespace-nowrap shrink-0"
          >
            <Reference3DIcon name="file-text" className="h-4.5 w-4.5 shrink-0" />
            <span>View Resume</span>
          </a>
        </div>
      </div>

      {/* Liquid Glass Desk Framing the Full-Width Tilted Newspaper Stack */}
      <div
        ref={deskRef}
        className="newspaper-desk newspaper-desk-fit relative overflow-hidden rounded-2xl border border-white/35 px-2 py-2 sm:px-4 sm:py-3 lg:px-6 lg:py-3.5"
      >
        <div ref={stageRef} className="newspaper-stage-fit relative z-10 w-full">
          <div
            ref={paperRef}
            className="newspaper-stack-fit mx-auto w-[480px] sm:w-full sm:max-w-[1460px]"
          >
            {/* Layered, Tilted Off-White Paper Backing Sheets */}
            <div
              aria-hidden="true"
              className="newspaper-sheet-layer pointer-events-none absolute inset-0 rounded-[2px] bg-[#E5E0D5] -rotate-[1.4deg] -translate-x-1 -translate-y-0.5 sm:-rotate-[1.8deg] sm:-translate-x-2 sm:-translate-y-1"
            />
            <div
              aria-hidden="true"
              className="newspaper-sheet-layer pointer-events-none absolute inset-0 rounded-[2px] bg-[#ECE8DE] rotate-[1.1deg] translate-x-1 translate-y-0.5 sm:rotate-[1.5deg] sm:translate-x-2 sm:translate-y-1"
            />
            <div
              aria-hidden="true"
              className="newspaper-sheet-layer pointer-events-none absolute inset-0 hidden rounded-[2px] bg-[#F0ECE3] -rotate-[0.75deg] translate-x-1 -translate-y-0.5 sm:block"
            />

            {/* Single-Screen Foreground Cream Newspaper Broadsheet */}
            <motion.article
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Sabarivasan G Single-Page Newspaper Resume"
              className="newspaper-sheet-front relative rounded-[2px] px-3 py-2 text-[#141414] sm:px-5 sm:py-3 md:-rotate-[0.35deg] lg:px-[clamp(1.25rem,2.1vw,2rem)] lg:py-[clamp(0.7rem,1.4dvh,1.15rem)]"
            >
              {/* Subtle Newsprint Grain Overlay */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.055] mix-blend-multiply"
              >
                <filter id="editorial-newsprint-grain">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.86"
                    numOctaves="3"
                    stitchTiles="stitch"
                  />
                  <feColorMatrix type="saturate" values="0" />
                </filter>
                <rect
                  width="100%"
                  height="100%"
                  filter="url(#editorial-newsprint-grain)"
                />
              </svg>

              <div className="relative z-10">
                {/* Top Double Rule & Dateline Bar */}
                <div className="border-t-[2px] border-[#1A1A1A] pt-[2px]">
                  <div className="border-t border-[#1A1A1A] border-b border-[#1A1A1A]/75 py-0.5 lg:py-[clamp(0.15rem,0.35dvh,0.3rem)]">
                    <div className="flex items-center justify-between gap-2 text-[#222222]">
                      <span className="font-news-body text-[9.5px] sm:text-[11px] lg:text-[clamp(10.5px,min(1.32dvh,0.82vw),12.5px)]">
                        {PROFILE.location}, {PROFILE.academicYear}
                      </span>

                      <span className="font-news-body text-[9.5px] italic sm:text-[11px] lg:text-[clamp(10.5px,min(1.32dvh,0.82vw),12.5px)]">
                        Sabarivasan&apos;s Newspaper Resume
                      </span>

                      <a
                        href={RESUME_PDF_PATH}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open Official Resume PDF"
                        title="Open Official Resume PDF"
                        className="inline-flex items-center gap-1.5 px-0.5 text-[#1A1A1A] transition-colors hover:text-[#555B91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#555B91]"
                      >
                        <span className="font-news-body hidden text-[10px] font-bold tracking-wider uppercase sm:inline lg:text-[11px]">
                          PDF
                        </span>
                        <span
                          aria-hidden="true"
                          className="flex flex-col gap-[2.5px]"
                        >
                          <span className="block h-[1.5px] w-4 bg-current" />
                          <span className="block h-[1.5px] w-4 bg-current" />
                          <span className="block h-[1.5px] w-4 bg-current" />
                        </span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Prominent Newspaper Masthead */}
                <header className="text-center">
                  <h1 className="font-news-masthead pt-1.5 pb-1 text-[1.6rem] font-black tracking-[0.04em] text-[#111111] uppercase leading-[0.94] sm:text-[2.35rem] lg:pt-[clamp(0.35rem,0.9dvh,0.7rem)] lg:pb-[clamp(0.25rem,0.6dvh,0.45rem)] lg:text-[clamp(2.1rem,min(4.7dvh,3.4vw),3.25rem)]">
                    SABARIVASAN G
                  </h1>

                  <div className="border-t border-[#1A1A1A] border-b border-[#1A1A1A] py-0.5 lg:py-[clamp(0.18rem,0.42dvh,0.34rem)]">
                    <p className="font-news-body text-[9.5px] italic text-[#252525] sm:text-[11px] lg:text-[clamp(11px,min(1.42dvh,0.9vw),13.5px)]">
                      {PROFILE.degree} · {PROFILE.college} · {PROFILE.yearLabel}
                    </p>
                  </div>
                </header>

                {/* Responsive Single-Screen Broadsheet Grid:
                    - Mobile & Portrait Tablet (< lg): Full-width Hero Lead + Photo over 2 balanced newspaper columns
                    - Desktop (>= lg): Balanced 3-Column Full-Width Broadsheet (Col 1 [5] | Col 2 [4] | Col 3 [3]) */}
                <div className="mt-2 grid grid-cols-2 items-start gap-2.5 sm:gap-4 lg:mt-[clamp(0.45rem,1.1dvh,0.85rem)] lg:grid-cols-12 lg:items-stretch lg:gap-0">
                  {/* COLUMN 1: Lead Story + Photo + Education + Achievements (contents on < lg so Hero spans 2 cols & Education stays Col 1) */}
                  <div className="contents lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:border-r lg:border-[#1A1A1A]/20 lg:pr-[clamp(0.85rem,1.4vw,1.35rem)]">
                    {/* Lead Feature Story + Photo */}
                    <section
                      aria-labelledby="editorial-lead-heading"
                      className="col-span-2 grid grid-cols-12 items-start gap-2.5 border-b border-[#1A1A1A]/25 pb-2 sm:gap-3.5 sm:pb-2.5 lg:gap-3 lg:pb-[clamp(0.45rem,1.05dvh,0.8rem)]"
                    >
                      <div className="col-span-7">
                        <p className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase sm:text-[9.5px] lg:text-[clamp(9.5px,min(1.2dvh,0.75vw),11px)]">
                          PORTFOLIO CHRONICLE
                        </p>
                        <h2
                          id="editorial-lead-heading"
                          className="font-news-headline mt-0.5 text-[12.5px] font-extrabold tracking-[-0.02em] text-[#111111] uppercase leading-[1.08] sm:text-[16px] lg:text-[clamp(16px,min(2.35dvh,1.45vw),23px)]"
                        >
                          AI &amp; DATA SCIENCE STUDENT BUILDS TECHNICAL DEPTH
                        </h2>
                        <p className="font-news-body mt-0.5 text-[8.5px] italic text-[#4D4D4D] sm:text-[10px] lg:mt-1 lg:text-[clamp(10px,min(1.28dvh,0.8vw),12px)]">
                          By {PROFILE.name} | {PROFILE.yearLabel} ·{' '}
                          {PROFILE.location}
                        </p>

                        <p className="font-news-body mt-1.5 text-[9px] leading-[1.36] text-[#1D1D1D] sm:text-[10.5px] sm:leading-[1.42] lg:mt-[clamp(0.3rem,0.7dvh,0.55rem)] lg:text-[clamp(10.5px,min(1.38dvh,0.85vw),13.5px)] lg:leading-[1.45]">
                          <strong className="font-bold text-[#111111]">
                            Career Objective:
                          </strong>{' '}
                          To build a successful career in technology by applying
                          my knowledge of programming, data analysis and
                          mathematics to Artificial Intelligence and Data
                          Science, growing through continuous learning,
                          dedication and hands-on practice.
                        </p>

                        <p className="font-news-body mt-1 hidden text-[10px] leading-[1.4] text-[#2B2B2B] sm:block lg:mt-[clamp(0.25rem,0.55dvh,0.45rem)] lg:text-[clamp(10px,min(1.32dvh,0.82vw),13px)] lg:leading-[1.42]">
                          <strong className="font-bold text-[#111111]">
                            Academic Focus:
                          </strong>{' '}
                          {PROFILE.aboutLead}
                        </p>
                      </div>

                      <figure className="col-span-5">
                        <div className="border border-[#1A1A1A]/25 bg-[#E7E2D8] p-0.5 shadow-[0_2px_6px_rgba(0,0,0,0.08)]">
                          <ResilientImage
                            src={FEATURE_PHOTO_URL}
                            alt="Sabarivasan G and peers during the Smart India Hackathon internal round at Sri Ramakrishna Institute of Technology"
                            fallbackTitle="Sabarivasan G — SRIT Coimbatore"
                            loading="eager"
                            fetchPriority="high"
                            width={1280}
                            height={800}
                            className="aspect-[16/10] w-full object-cover object-[50%_26%]"
                          />
                        </div>
                        <figcaption className="font-news-body mt-1 text-[8px] italic leading-tight text-[#4D4D4D] sm:text-[9px] lg:text-[clamp(9px,min(1.15dvh,0.72vw),11px)]">
                          Fig. 1 — Smart India Hackathon internal round, SRIT
                          Coimbatore.
                        </figcaption>
                      </figure>
                    </section>

                    {/* Lower Left (< lg) / Lower Column 1 (lg): Education + Achievements */}
                    <div className="col-span-1 space-y-2 border-r border-[#1A1A1A]/20 pr-2 sm:pr-3 lg:mt-[clamp(0.4rem,0.95dvh,0.75rem)] lg:flex lg:flex-1 lg:flex-col lg:justify-between lg:space-y-[clamp(0.45rem,1.05dvh,0.85rem)] lg:border-r-0 lg:pr-0">
                      {/* EDUCATION */}
                      <section aria-labelledby="resume-education-heading">
                        <p className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]">
                          ACADEMIC RECORD
                        </p>
                        <h2
                          id="resume-education-heading"
                          className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(12px,min(1.55dvh,0.95vw),14.5px)]"
                        >
                          EDUCATION
                        </h2>

                        <div className="mt-1 divide-y divide-dotted divide-[#1A1A1A]/30 lg:mt-[clamp(0.25rem,0.55dvh,0.45rem)]">
                          {EDUCATION_ITEMS.map((edu) => (
                            <div
                              key={edu.title}
                              className="flex items-start justify-between gap-2 py-1 first:pt-0 last:pb-0 lg:py-[clamp(0.22rem,0.52dvh,0.42rem)]"
                            >
                              <div className="min-w-0">
                                <h3 className="font-news-masthead text-[9.5px] font-bold leading-snug text-[#111111] sm:text-[11px] lg:text-[clamp(11px,min(1.42dvh,0.88vw),13.5px)]">
                                  {edu.title}
                                </h3>
                                <p className="font-news-body text-[8px] italic leading-snug text-[#454545] sm:text-[9.5px] lg:text-[clamp(9.5px,min(1.22dvh,0.76vw),11.5px)]">
                                  {edu.institution}
                                </p>
                              </div>
                              <span className="font-news-body shrink-0 border border-[#1A1A1A]/35 bg-[#EBE7DD] px-1.5 py-0.5 text-[8.5px] font-bold text-[#111111] tabular-nums sm:text-[9.5px] lg:text-[clamp(9.5px,min(1.22dvh,0.76vw),11.5px)]">
                                {edu.score}
                              </span>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* ACHIEVEMENTS (shown below Education in Col 1 on Desktop >= lg) */}
                      <section
                        aria-labelledby="resume-achievements-heading"
                        className="hidden border-t border-[#1A1A1A]/20 pt-[clamp(0.35rem,0.85dvh,0.65rem)] lg:block"
                      >
                        <p className="font-news-headline text-[9.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]">
                          MILESTONES
                        </p>
                        <h2
                          id="resume-achievements-heading"
                          className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 font-extrabold tracking-tight text-[#111111] uppercase lg:text-[clamp(12px,min(1.55dvh,0.95vw),14.5px)]"
                        >
                          ACHIEVEMENTS
                        </h2>

                        <ul className="font-news-body mt-[clamp(0.25rem,0.55dvh,0.45rem)] space-y-[clamp(0.2rem,0.48dvh,0.38rem)] text-[#1D1D1D] lg:text-[clamp(10.5px,min(1.36dvh,0.84vw),13px)] lg:leading-[1.4]">
                          {ACHIEVEMENT_ITEMS.map((item) => (
                            <li
                              key={item.label}
                              className="flex items-start gap-1.5"
                            >
                              <span
                                aria-hidden="true"
                                className="text-[#555B91]"
                              >
                                ▪
                              </span>
                              <span>
                                <strong className="font-bold text-[#111111]">
                                  {item.label}
                                </strong>{' '}
                                <span>{item.detail}</span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </section>

                      {/* On Mobile/Tablet (< lg), Certifications & Academic Learning sit cleanly under Education in Col 1 */}
                      <section
                        aria-labelledby="resume-certifications-mobile-heading"
                        className="border-t border-[#1A1A1A]/20 pt-1.5 lg:hidden"
                      >
                        <p className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase">
                          VERIFIED TRAINING
                        </p>
                        <h2
                          id="resume-certifications-mobile-heading"
                          className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px]"
                        >
                          CERTIFICATIONS &amp; COURSES
                        </h2>

                        <ul className="font-news-body mt-1 space-y-0.5 text-[8.5px] leading-[1.3] text-[#1D1D1D] sm:text-[9.5px]">
                          {CERTIFICATION_ITEMS.map((cert) => (
                            <li
                              key={cert.label}
                              className="flex items-start gap-1"
                            >
                              <span
                                aria-hidden="true"
                                className="text-[#555B91]"
                              >
                                ▪
                              </span>
                              <span>
                                <strong className="font-bold text-[#111111]">
                                  {cert.label}
                                </strong>{' '}
                                <span className="text-[#2D2D2D]">
                                  {cert.detail}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </section>

                      <section
                        aria-labelledby="resume-learning-mobile-heading"
                        className="border-t border-[#1A1A1A]/20 pt-1.5 lg:hidden"
                      >
                        <p className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase">
                          COURSEWORK
                        </p>
                        <h2
                          id="resume-learning-mobile-heading"
                          className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px]"
                        >
                          ACADEMIC LEARNING
                        </h2>

                        <ul className="font-news-body mt-1 grid grid-cols-1 gap-x-2 gap-y-0.5 text-[8.5px] leading-[1.32] text-[#1D1D1D] sm:grid-cols-2 sm:text-[9.5px]">
                          {ACADEMIC_LEARNING_TOPICS.map((topic) => (
                            <li key={topic} className="flex items-start gap-1">
                              <span
                                aria-hidden="true"
                                className="text-[#555B91]"
                              >
                                ▪
                              </span>
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    </div>
                  </div>

                  {/* COLUMN 2 (Desktop: Center 4 cols — Certifications + Academic Learning | Mobile: Top of Right Col? Merged cleanly via responsive placement) */}
                  <div className="contents lg:col-span-4 lg:flex lg:flex-col lg:justify-between lg:border-r lg:border-[#1A1A1A]/20 lg:px-[clamp(0.85rem,1.4vw,1.35rem)]">
                    {/* CERTIFICATIONS & COURSES (Col 2 on Desktop; placed in Col 2 on < lg directly above Traits or inside Col 2 wrapper) */}
                    <section
                      aria-labelledby="resume-certifications-heading"
                      className="hidden lg:block"
                    >
                      <p className="font-news-headline text-[9.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]">
                        VERIFIED TRAINING
                      </p>
                      <h2
                        id="resume-certifications-heading"
                        className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 font-extrabold tracking-tight text-[#111111] uppercase lg:text-[clamp(12px,min(1.55dvh,0.95vw),14.5px)]"
                      >
                        CERTIFICATIONS &amp; COURSES
                      </h2>

                      <ul className="font-news-body mt-[clamp(0.25rem,0.55dvh,0.45rem)] divide-y divide-dotted divide-[#1A1A1A]/25 text-[#1D1D1D] lg:text-[clamp(10.5px,min(1.36dvh,0.84vw),13px)] lg:leading-[1.4]">
                        {CERTIFICATION_ITEMS.map((cert) => (
                          <li
                            key={cert.label}
                            className="flex items-start gap-1.5 py-[clamp(0.22rem,0.55dvh,0.44rem)] first:pt-0 last:pb-0"
                          >
                            <span
                              aria-hidden="true"
                              className="text-[#555B91]"
                            >
                              ▪
                            </span>
                            <span>
                              <strong className="font-bold text-[#111111]">
                                {cert.label}
                              </strong>{' '}
                              <span className="text-[#2D2D2D]">
                                {cert.detail}
                              </span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </section>

                    {/* ACADEMIC LEARNING (Desktop Center Column bottom) */}
                    <section
                      aria-labelledby="resume-learning-heading"
                      className="hidden border-t border-[#1A1A1A]/20 pt-[clamp(0.35rem,0.85dvh,0.65rem)] lg:block"
                    >
                      <p className="font-news-headline text-[9.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]">
                        COURSEWORK
                      </p>
                      <h2
                        id="resume-learning-heading"
                        className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 font-extrabold tracking-tight text-[#111111] uppercase lg:text-[clamp(12px,min(1.55dvh,0.95vw),14.5px)]"
                      >
                        ACADEMIC LEARNING
                      </h2>

                      <ul className="font-news-body mt-[clamp(0.25rem,0.55dvh,0.45rem)] grid grid-cols-2 gap-x-3 gap-y-[clamp(0.18rem,0.42dvh,0.34rem)] text-[#1D1D1D] lg:text-[clamp(10px,min(1.32dvh,0.82vw),12.5px)] lg:leading-[1.36]">
                        {ACADEMIC_LEARNING_TOPICS.map((topic) => (
                          <li key={topic} className="flex items-start gap-1.5">
                            <span
                              aria-hidden="true"
                              className="text-[#555B91]"
                            >
                              ▪
                            </span>
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </div>

                  {/* COLUMN 3: Right Editorial Side Rail (Quick Links & Contact, Stats, Technical Skills, Certifications on <lg, Traits & Quote) */}
                  <aside
                    aria-label="Resume Quick Links, Stats, Skills, Traits & Quote"
                    className="col-span-1 space-y-1.5 lg:col-span-3 lg:flex lg:flex-col lg:justify-between lg:space-y-[clamp(0.3rem,0.72dvh,0.55rem)] lg:pl-[clamp(0.85rem,1.4vw,1.35rem)]"
                  >
                    {/* QUICK LINKS & CONTACT */}
                    <section aria-labelledby="resume-quicklinks-heading">
                      <p className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]">
                        QUICK LINKS
                      </p>
                      <h2
                        id="resume-quicklinks-heading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(12px,min(1.55dvh,0.95vw),14.5px)]"
                      >
                        RESUME &amp; CHANNELS
                      </h2>

                      <div className="font-news-body mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[8.5px] font-bold text-[#111111] sm:text-[9.5px] lg:text-[clamp(10px,min(1.3dvh,0.82vw),12.5px)]">
                        <a
                          href={RESUME_PDF_PATH}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-[#111111]/60 underline-offset-2 transition-colors hover:text-[#555B91] hover:decoration-[#555B91] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#555B91]"
                        >
                          Resume PDF
                        </a>
                        {onNavigateFeature && (
                          <>
                            <button
                              type="button"
                              onClick={() => onNavigateFeature('achievements')}
                              className="font-news-body cursor-pointer underline decoration-[#111111]/60 underline-offset-2 transition-colors hover:text-[#555B91] hover:decoration-[#555B91] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#555B91]"
                            >
                              Achievements
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigateFeature('certifications')}
                              className="font-news-body cursor-pointer underline decoration-[#111111]/60 underline-offset-2 transition-colors hover:text-[#555B91] hover:decoration-[#555B91] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#555B91]"
                            >
                              Certificates
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigateFeature('skills')}
                              className="font-news-body cursor-pointer underline decoration-[#111111]/60 underline-offset-2 transition-colors hover:text-[#555B91] hover:decoration-[#555B91] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#555B91]"
                            >
                              Skills
                            </button>
                          </>
                        )}
                        <a
                          href={PROFILE.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-[#111111]/60 underline-offset-2 transition-colors hover:text-[#555B91] hover:decoration-[#555B91] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#555B91]"
                        >
                          LinkedIn
                        </a>
                      </div>

                      <dl className="font-news-body mt-1 space-y-0.5 border-t border-dotted border-[#1A1A1A]/30 pt-1 text-[8px] text-[#262626] sm:text-[9px] lg:text-[clamp(9.5px,min(1.25dvh,0.78vw),12px)]">
                        <div className="flex flex-wrap items-baseline gap-1">
                          <dt className="font-bold text-[#111111] uppercase">
                            Email:
                          </dt>
                          <dd className="min-w-0 break-all">
                            <a
                              href={`mailto:${PROFILE.email}`}
                              className="hover:text-[#555B91] hover:underline"
                            >
                              {PROFILE.email}
                            </a>
                          </dd>
                        </div>
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          <div className="flex items-baseline gap-1">
                            <dt className="font-bold text-[#111111] uppercase">
                              Phone:
                            </dt>
                            <dd className="tabular-nums">
                              <a
                                href={`tel:${PROFILE.mobile}`}
                                className="hover:text-[#555B91] hover:underline"
                              >
                                {PROFILE.mobile}
                              </a>
                            </dd>
                          </div>
                          <div className="flex items-baseline gap-1">
                            <dt className="font-bold text-[#111111] uppercase">
                              Location:
                            </dt>
                            <dd>{PROFILE.location}</dd>
                          </div>
                        </div>
                      </dl>
                    </section>

                    {/* STATS / BY THE NUMBERS */}
                    <section
                      aria-labelledby="resume-stats-heading"
                      className="border-t border-[#1A1A1A]/25 pt-1.5 lg:pt-[clamp(0.28rem,0.65dvh,0.5rem)]"
                    >
                      <p className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]">
                        STATS
                      </p>
                      <h2
                        id="resume-stats-heading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(12px,min(1.55dvh,0.95vw),14.5px)]"
                      >
                        BY THE NUMBERS
                      </h2>
                      <ul className="font-news-body mt-0.5 space-y-0.5 text-[8.5px] font-bold text-[#151515] tabular-nums sm:text-[9.5px] lg:text-[clamp(10px,min(1.3dvh,0.8vw),12px)] lg:leading-[1.35]">
                        {EDITORIAL_STATS.map((stat) => (
                          <li key={stat}>{stat}</li>
                        ))}
                      </ul>
                    </section>

                    {/* TECHNICAL SKILLS */}
                    <section
                      aria-labelledby="resume-skills-heading"
                      className="border-t border-[#1A1A1A]/25 pt-1.5 lg:pt-[clamp(0.28rem,0.65dvh,0.5rem)]"
                    >
                      <p className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]">
                        CAPABILITIES
                      </p>
                      <h2
                        id="resume-skills-heading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(12px,min(1.55dvh,0.95vw),14.5px)]"
                      >
                        TECHNICAL SKILLS
                      </h2>

                      <dl className="mt-0.5 space-y-0.5 lg:space-y-[clamp(0.15rem,0.35dvh,0.28rem)]">
                        {TECHNICAL_SKILL_GROUPS.map((group) => (
                          <div
                            key={group.label}
                            className="font-news-body text-[8.5px] leading-[1.32] text-[#171717] sm:text-[9.5px] lg:text-[clamp(10px,min(1.3dvh,0.8vw),12px)] lg:leading-[1.36]"
                          >
                            <dt className="inline font-bold text-[#111111] uppercase">
                              {group.label}:{' '}
                            </dt>
                            <dd className="inline text-[#262626]">
                              {group.items}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </section>

                    {/* ACHIEVEMENTS (Mobile & Tablet < lg only, moved into Col 1 on lg+) */}
                    <section
                      aria-labelledby="resume-achievements-mobile-heading"
                      className="border-t border-[#1A1A1A]/25 pt-1.5 lg:hidden"
                    >
                      <p className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase">
                        MILESTONES
                      </p>
                      <h2
                        id="resume-achievements-mobile-heading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px]"
                      >
                        ACHIEVEMENTS
                      </h2>

                      <ul className="font-news-body mt-0.5 space-y-0.5 text-[8.5px] leading-[1.3] text-[#1D1D1D] sm:text-[9.5px]">
                        {ACHIEVEMENT_ITEMS.map((item) => (
                          <li key={item.label} className="flex items-start gap-1">
                            <span
                              aria-hidden="true"
                              className="text-[#555B91]"
                            >
                              ▪
                            </span>
                            <span>
                              <strong className="font-bold text-[#111111]">
                                {item.label}
                              </strong>{' '}
                              <span>{item.detail}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </section>

                    {/* SOFT SKILLS, STRENGTHS, INTERESTS & HOBBIES */}
                    <section
                      aria-labelledby="resume-traits-heading"
                      className="border-t border-[#1A1A1A]/25 pt-1.5 lg:pt-[clamp(0.28rem,0.65dvh,0.5rem)]"
                    >
                      <p className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]">
                        PROFILE TRAITS
                      </p>
                      <h2
                        id="resume-traits-heading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(12px,min(1.55dvh,0.95vw),14.5px)]"
                      >
                        STRENGTHS &amp; INTERESTS
                      </h2>

                      <div className="font-news-body mt-0.5 space-y-0.5 text-[8px] leading-[1.3] text-[#1D1D1D] sm:text-[9px] lg:space-y-[clamp(0.15rem,0.35dvh,0.28rem)] lg:text-[clamp(9.5px,min(1.24dvh,0.76vw),11.8px)] lg:leading-[1.34]">
                        <p>
                          <strong className="font-bold text-[#111111] uppercase">
                            Soft Skills:
                          </strong>{' '}
                          {SOFT_SKILL_ITEMS.join(' · ')}
                        </p>
                        <p>
                          <strong className="font-bold text-[#111111] uppercase">
                            Strengths:
                          </strong>{' '}
                          {STRENGTH_ITEMS.join(' · ')}
                        </p>
                        <p>
                          <strong className="font-bold text-[#111111] uppercase">
                            Interests:
                          </strong>{' '}
                          {INTEREST_ITEMS.join(' · ')}
                        </p>
                        <p>
                          <strong className="font-bold text-[#111111] uppercase">
                            Hobbies:
                          </strong>{' '}
                          {HOBBY_ITEMS.join(' · ')}
                        </p>
                      </div>
                    </section>

                    {/* QUOTE / LEARNING PHILOSOPHY */}
                    <section
                      aria-labelledby="resume-quote-heading"
                      className="border-t border-[#1A1A1A]/25 pt-1.5 lg:pt-[clamp(0.28rem,0.65dvh,0.5rem)]"
                    >
                      <p className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#555B91] uppercase lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]">
                        QUOTE
                      </p>
                      <h2
                        id="resume-quote-heading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(12px,min(1.55dvh,0.95vw),14.5px)]"
                      >
                        LEARNING PHILOSOPHY
                      </h2>

                      <blockquote className="font-news-body mt-0.5 border-t border-[#1A1A1A]/20 pt-1 text-[8.5px] italic leading-[1.34] text-[#1A1A1A] sm:text-[9.5px] lg:text-[clamp(10px,min(1.28dvh,0.78vw),12px)] lg:leading-[1.38]">
                        &ldquo;To strengthen my theoretical foundation and turn
                        it into practical technical skills through continuous,
                        hands-on learning.&rdquo;
                      </blockquote>
                    </section>
                  </aside>
                </div>

                {/* Bottom Closing Double Ink Rule */}
                <footer className="mt-2 border-t border-[#1A1A1A] pt-[2px] lg:mt-[clamp(0.4rem,0.95dvh,0.75rem)]">
                  <div className="flex items-center justify-between gap-2 border-t-[2px] border-[#1A1A1A] pt-1 text-[8.5px] text-[#3D3D3D] sm:text-[9.5px] lg:text-[clamp(9.5px,min(1.2dvh,0.75vw),11.5px)]">
                    <span className="font-news-body italic">
                      {PROFILE.name} · {PROFILE.location} · {PROFILE.degree}
                    </span>
                    <span className="font-news-body font-bold tracking-wider uppercase">
                      Official Resume Edition
                    </span>
                  </div>
                </footer>
              </div>
            </motion.article>
          </div>
        </div>
      </div>
    </section>
  );
}
