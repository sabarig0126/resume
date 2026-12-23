import { useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  INITIAL_PORTFOLIO_ITEMS,
  PROFILE,
  TECHNICAL_SKILLS,
  VERIFIED_CERTIFICATES_COUNT,
  VERIFIED_ISSUER_COUNT,
  VERIFIED_PROJECTS,
} from '../data/projects';
import { triggerCrystalBurst } from '../lib/glassEffects';
import {
  CloseIcon,
  CpuIcon,
  EducationIcon,
  GitHubOctoIcon,
  LinkedInModernIcon,
  MailEnvelopeIcon,
  RocketIcon,
  TrophyIcon,
} from './NextGenIcons';

interface AboutMeHighlightModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function compactSkillLabel(label: string): string {
  return label
    .replace(/\s+Programming$/i, '')
    .replace(/^Microsoft\s+/i, '')
    .replace(/^Data Structures and Algorithms$/i, 'DSA')
    .replace(/^Mathematical Computing$/i, 'Math Computing')
    .replace(/^AI Fundamentals$/i, 'AI')
    .trim();
}

function compactAchievementLabel(title: string, timeframe: string): string {
  if (/nptel|design thinking/i.test(title)) {
    const score = timeframe.match(/\d+%/)?.[0];
    return score ? `NPTEL Elite (${score})` : 'NPTEL Elite';
  }
  if (/smart india hackathon|\bsih\b/i.test(title)) {
    return 'SIH (Internal Round)';
  }
  if (/innovathon/i.test(title)) {
    return 'INNOVATHON 2026';
  }
  if (/illuminate/i.test(title)) {
    return 'E-Cell IIT Bombay Bootcamp';
  }
  if (/tedxsrit/i.test(title)) {
    return 'TEDxSRIT';
  }
  return title;
}

function buildHighlightCards() {
  const shortDegree = PROFILE.degree.replace(/^B\.Tech in Artificial Intelligence & Data Science$/i, 'B.Tech AI & Data Science');
  const shortCollege = PROFILE.college.includes('Sri Ramakrishna Institute of Technology')
    ? 'SRIT'
    : PROFILE.college;
  const shortYear = PROFILE.yearLabel.replace(/\s+Student$/i, '');

  const skillsSummary = TECHNICAL_SKILLS.flatMap((group) => group.items)
    .map(compactSkillLabel)
    .join(', ');

  const achievementsSummary = INITIAL_PORTFOLIO_ITEMS.filter(
    (item) => item.category === 'Achievements'
  )
    .map((item) => compactAchievementLabel(item.title, item.timeframe))
    .join(' · ');

  const projectsSummary = VERIFIED_PROJECTS.map((project) => {
    const cleanStatus = project.status.replace(/^🚧\s*/, '').trim();
    if (/coming soon/i.test(cleanStatus)) {
      return `${project.title} (${cleanStatus})`;
    }
    return `${project.title} · ${project.subtitle}`;
  }).join(' | ');

  return [
    {
      id: 'education',
      title: 'Education',
      value: `${shortDegree} · ${shortCollege} · ${shortYear}`,
      accent: 'text-[#FFFFFF]/95',
      iconTone: 'text-[#C8FF00]',
      Icon: EducationIcon,
    },
    {
      id: 'skills',
      title: 'Technical Skills',
      value: skillsSummary,
      accent: 'text-[#FFFFFF]/95',
      iconTone: 'text-[#EC4186]',
      Icon: CpuIcon,
    },
    {
      id: 'achievements',
      title: 'Achievements',
      value: `${achievementsSummary} · ${VERIFIED_CERTIFICATES_COUNT} Certs (${VERIFIED_ISSUER_COUNT} Orgs)`,
      accent: 'text-[#FFFFFF]/95',
      iconTone: 'text-[#C8FF00]',
      Icon: TrophyIcon,
    },
    {
      id: 'projects',
      title: 'Projects',
      value: projectsSummary,
      accent: 'text-[#FFFFFF]/95',
      iconTone: 'text-[#EC4186]',
      Icon: RocketIcon,
    },
  ];
}

export function AboutMeHighlightModal({
  isOpen,
  onClose,
}: AboutMeHighlightModalProps) {
  const highlightCards = useMemo(() => buildHighlightCards(), []);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggerCrystalBurst(closeButtonRef.current, 'dissolve');
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-highlight-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => {
            triggerCrystalBurst(closeButtonRef.current, 'dissolve');
            onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081C1D]/76 p-3 backdrop-blur-xl sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, scale: 0.97, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.1, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface-strong glass-accent-pink relative flex max-h-[90dvh] w-full max-w-[740px] flex-col overflow-hidden rounded-2xl text-[#FFFFFF] shadow-[0_32px_80px_-18px_rgba(8,28,29,0.84),0_0_46px_-14px_rgba(200,255,0,0.14)]"
          >
            {/* Subtle Ambient Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#EC4186]/11 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-[#C8FF00]/8 blur-3xl"
            />

            {/* Scrollable Body Containing Repositioned Hero Header, About Me & 2x2 Grid */}
            <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y px-4 pt-4 pb-4 sm:px-7 sm:pt-5 sm:pb-6">
              {/* Top Utility Row: Quiet Kicker + Close Button */}
              <div className="flex items-center justify-between gap-4">
                <p className="font-kalam text-sm font-semibold tracking-[0.14em] text-[#C8FF00] uppercase">
                  Profile Highlight
                </p>

                <button
                  ref={closeButtonRef}
                  type="button"
                  data-sfx="custom"
                  onClick={(e) => {
                    triggerCrystalBurst(e.currentTarget, 'dissolve');
                    onClose();
                  }}
                  aria-label="Close About Me Highlight Card"
                  className="touch-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186] sm:h-11 sm:w-11"
                >
                  <CloseIcon surface="dark" tone="silver" className="h-5 w-5" />
                </button>
              </div>

              {/* Hero Identity Row: Enlarged App Logo Left + SABARIVASAN G Right */}
              <div className="mt-3 flex flex-row items-center gap-3.5 border-b border-white/25 pb-4 sm:mt-4 sm:gap-6 sm:pb-6">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/50 bg-gradient-to-br from-[#EC4186]/16 via-[#081C1D]/92 to-[#081C1D]/96 shadow-[0_0_28px_-6px_rgba(200,255,0,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] sm:h-24 sm:w-24 md:h-28 md:w-28">
                  <picture className="contents">
                    <source
                      srcSet="/assets/aistudio/image_f02d2107-160.avif 160w, /assets/aistudio/image_f02d2107-320.avif 320w"
                      sizes="(max-width: 639px) 64px, (max-width: 767px) 96px, 112px"
                      type="image/avif"
                    />
                    <source
                      srcSet="/assets/aistudio/image_f02d2107-160.webp 160w, /assets/aistudio/image_f02d2107-320.webp 320w"
                      sizes="(max-width: 639px) 64px, (max-width: 767px) 96px, 112px"
                      type="image/webp"
                    />
                    <img
                      src="/assets/aistudio/image_f02d2107.png"
                      alt="Sabarivasan G"
                      width={112}
                      height={112}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      draggable={false}
                      className="h-full w-full select-none object-cover object-center"
                    />
                  </picture>
                </div>

                <div className="min-w-0 flex-1">
                  <h2
                    id="about-highlight-title"
                    className="font-road-rage text-[1.75rem] font-normal tracking-[0.04em] text-[#FF3B30] uppercase leading-none sm:text-4xl sm:tracking-[0.05em]"
                  >
                    {PROFILE.name}
                  </h2>
                  <p className="mt-1 font-kalam text-sm font-bold leading-snug text-[#FFFFFF] sm:mt-1.5 sm:text-[17px]">
                    {PROFILE.degree}
                  </p>
                  <p className="mt-0.5 font-kalam text-[13.5px] leading-snug text-[#FFFFFF]/85 sm:text-[15px]">
                    {PROFILE.college} · {PROFILE.yearLabel}
                  </p>
                </div>
              </div>

              {/* Open About Me Section */}
              <section
                aria-labelledby="highlight-about-heading"
                className="mt-5"
              >
                <h3
                  id="highlight-about-heading"
                  className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309]"
                >
                  About Me
                </h3>
                <p className="mt-1 font-kalam text-[15.5px] leading-relaxed text-[#FFFFFF]/95 sm:text-base">
                  {PROFILE.aboutLead}
                </p>
              </section>

              {/* 2x2 Highlight Cards Grid */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
                {highlightCards.map((card) => {
                  const CardIcon = card.Icon;
                  return (
                    <section
                      key={card.id}
                      aria-labelledby={`highlight-${card.id}-heading`}
                      className="rounded-xl border border-white/30 bg-[#081C1D]/55 px-3.5 py-3 transition-colors duration-200 hover:border-[#EC4186]/70 sm:px-4 sm:py-3.5"
                    >
                      <CardIcon
                        surface="dark"
                        className={`block h-5.5 w-5.5 ${card.iconTone}`}
                      />
                      <h3
                        id={`highlight-${card.id}-heading`}
                        className="mt-2 font-caveat text-xl font-normal tracking-wide text-[#FEF309]"
                      >
                        {card.title}
                      </h3>
                      <p
                        className={`mt-1 font-kalam text-[15px] leading-snug sm:text-[15.5px] ${card.accent}`}
                      >
                        {card.value}
                      </p>
                    </section>
                  );
                })}
              </div>
            </div>

            {/* Footer: Quick Links */}
            <div className="relative z-10 flex shrink-0 items-center justify-center border-t border-white/25 bg-[#081C1D]/85 px-5 py-3.5 sm:px-7">
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-kalam text-[13.5px] text-[#FFFFFF]/85">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="touch-press inline-flex items-center gap-1.5 rounded-md transition-all duration-150 hover:scale-105 hover:text-[#C8FF00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  <GitHubOctoIcon surface="dark" tone="silver" className="h-4.5 w-4.5 shrink-0" />
                  <span>GitHub</span>
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="touch-press inline-flex items-center gap-1.5 rounded-md transition-all duration-150 hover:scale-105 hover:text-[#C8FF00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  <LinkedInModernIcon surface="dark" tone="silver" className="h-4.5 w-4.5 shrink-0" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="touch-press inline-flex items-center gap-1.5 rounded-md transition-all duration-150 hover:scale-105 hover:text-[#C8FF00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  <MailEnvelopeIcon surface="dark" tone="silver" className="h-4.5 w-4.5 shrink-0" />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
