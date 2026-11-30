import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRightIcon,
  AwardIcon,
  CloseIcon,
  CpuIcon,
  EducationIcon,
  FileDossierIcon,
  LayersDeckIcon,
  MenuGridIcon,
  NextGenIconComponent,
  OverviewIcon,
  RocketIcon,
  SendVectorIcon,
  TrophyIcon,
} from './NextGenIcons';
import {
  prefetchAllNavigationChunks,
  prefetchModalChunk,
  prefetchViewChunk,
} from '../lib/assetPreloader';
import { triggerCrystalBurst } from '../lib/glassEffects';
import { soundEffects } from '../lib/soundEffects';
import { FeatureId } from '../types/portfolio';

export interface MenuFeatureItem {
  id: FeatureId;
  number: string;
  label: string;
  icon: NextGenIconComponent;
  badgeStyle: string;
  hoverStyle: string;
  iconColor: string;
  iconHoverMotion: string;
  activeIconGlow: string;
}

const PINK_BADGE =
  'border-[#C68F9E]/55 bg-gradient-to-br from-white/35 via-[#C68F9E]/28 to-[#A78DBB]/20';
const PINK_HOVER =
  'group-hover:border-[#E0AD9B] group-hover:shadow-[0_0_16px_-2px_rgba(198,143,158,0.58)]';
const LIME_BADGE =
  'border-[#E0AD9B]/55 bg-gradient-to-br from-white/35 via-[#E0AD9B]/28 to-[#777BAF]/20';
const LIME_HOVER =
  'group-hover:border-[#FFFFFF] group-hover:shadow-[0_0_16px_-2px_rgba(224,173,155,0.58)]';

export const MENU_FEATURES: MenuFeatureItem[] = [
  {
    id: 'overview',
    number: '01',
    label: 'Overview',
    icon: OverviewIcon,
    badgeStyle: PINK_BADGE,
    hoverStyle: PINK_HOVER,
    iconColor: 'text-[#FFE8DD]',
    iconHoverMotion: 'group-hover:rotate-12 group-hover:scale-110',
    activeIconGlow: 'drop-shadow-[0_0_8px_rgba(224,173,155,0.85)]',
  },
  {
    id: 'achievements',
    number: '02',
    label: 'Achievements',
    icon: TrophyIcon,
    badgeStyle: LIME_BADGE,
    hoverStyle: LIME_HOVER,
    iconColor: 'text-[#FFFFFF]',
    iconHoverMotion: 'group-hover:-translate-y-0.5 group-hover:scale-110',
    activeIconGlow: 'drop-shadow-[0_0_8px_rgba(224,173,155,0.85)]',
  },
  {
    id: 'skills',
    number: '03',
    label: 'Technical Skills',
    icon: CpuIcon,
    badgeStyle: PINK_BADGE,
    hoverStyle: PINK_HOVER,
    iconColor: 'text-[#FFE8DD]',
    iconHoverMotion: 'group-hover:-rotate-6 group-hover:scale-110',
    activeIconGlow: 'drop-shadow-[0_0_8px_rgba(224,173,155,0.85)]',
  },
  {
    id: 'certifications',
    number: '04',
    label: 'Certifications',
    icon: AwardIcon,
    badgeStyle: LIME_BADGE,
    hoverStyle: LIME_HOVER,
    iconColor: 'text-[#FFFFFF]',
    iconHoverMotion: 'group-hover:rotate-6 group-hover:scale-110',
    activeIconGlow: 'drop-shadow-[0_0_8px_rgba(224,173,155,0.85)]',
  },
  {
    id: 'education',
    number: '05',
    label: 'Education',
    icon: EducationIcon,
    badgeStyle: PINK_BADGE,
    hoverStyle: PINK_HOVER,
    iconColor: 'text-[#FFE8DD]',
    iconHoverMotion: 'group-hover:-translate-y-0.5 group-hover:-rotate-6 group-hover:scale-105',
    activeIconGlow: 'drop-shadow-[0_0_8px_rgba(224,173,155,0.85)]',
  },
  {
    id: 'projects',
    number: '06',
    label: 'Projects',
    icon: RocketIcon,
    badgeStyle: LIME_BADGE,
    hoverStyle: LIME_HOVER,
    iconColor: 'text-[#FFFFFF]',
    iconHoverMotion: 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-110',
    activeIconGlow: 'drop-shadow-[0_0_8px_rgba(224,173,155,0.85)]',
  },
  {
    id: 'resume',
    number: '07',
    label: 'Resume',
    icon: FileDossierIcon,
    badgeStyle: PINK_BADGE,
    hoverStyle: PINK_HOVER,
    iconColor: 'text-[#FFE8DD]',
    iconHoverMotion: 'group-hover:-rotate-6 group-hover:scale-105',
    activeIconGlow: 'drop-shadow-[0_0_8px_rgba(224,173,155,0.85)]',
  },
  {
    id: 'portfolioPdf',
    number: '08',
    label: 'Portfolio',
    icon: LayersDeckIcon,
    badgeStyle: LIME_BADGE,
    hoverStyle: LIME_HOVER,
    iconColor: 'text-[#FFFFFF]',
    iconHoverMotion: 'group-hover:rotate-3 group-hover:scale-110',
    activeIconGlow: 'drop-shadow-[0_0_8px_rgba(224,173,155,0.85)]',
  },
  {
    id: 'contact',
    number: '09',
    label: 'Contact',
    icon: SendVectorIcon,
    badgeStyle: PINK_BADGE,
    hoverStyle: PINK_HOVER,
    iconColor: 'text-[#FFE8DD]',
    iconHoverMotion: 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105',
    activeIconGlow: 'drop-shadow-[0_0_8px_rgba(224,173,155,0.85)]',
  },
];

interface HeaderProps {
  activeFeature: FeatureId;
  onSelectFeature: (feature: FeatureId) => void;
  isAboutOpen?: boolean;
  onOpenAboutCard: () => void;
}

export function Header({
  activeFeature,
  onSelectFeature,
  isAboutOpen = false,
  onOpenAboutCard,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const menuDialogRef = useRef<HTMLDivElement | null>(null);
  const wasMenuOpenRef = useRef(false);

  const extraLabels: Partial<Record<FeatureId, string>> = {
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
    notFound: 'Page Not Found',
  };
  const currentLabel =
    MENU_FEATURES.find((f) => f.id === activeFeature)?.label ??
    extraLabels[activeFeature] ??
    MENU_FEATURES[0].label;

  useEffect(() => {
    setMenuOpen(false);
  }, [activeFeature]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('portfolio:overlay-blur', {
        detail: { source: 'header-menu', active: menuOpen },
      })
    );
    return () => {
      if (menuOpen) {
        window.dispatchEvent(
          new CustomEvent('portfolio:overlay-blur', {
            detail: { source: 'header-menu', active: false },
          })
        );
      }
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) {
      if (wasMenuOpenRef.current) {
        wasMenuOpenRef.current = false;
        menuButtonRef.current?.focus();
      }
      return;
    }

    wasMenuOpenRef.current = true;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEffects.playModalClose();
        triggerCrystalBurst(closeButtonRef.current, 'dissolve');
        setMenuOpen(false);
        return;
      }
      if (e.key === 'Tab' && menuDialogRef.current) {
        const focusables = Array.from(
          menuDialogRef.current.querySelectorAll<HTMLElement>(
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
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleOpenMenu = () => {
    prefetchAllNavigationChunks();
    soundEffects.playModalOpen();
    setMenuOpen(true);
  };

  const handleCloseMenu = (burstOrigin?: Element | null) => {
    soundEffects.playModalClose();
    if (burstOrigin) {
      triggerCrystalBurst(burstOrigin, 'dissolve');
    }
    setMenuOpen(false);
  };

  const handleChooseFeature = (id: FeatureId) => {
    onSelectFeature(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/35 bg-gradient-to-r from-[#555B91]/72 via-[#777BAF]/62 to-[#A78DBB]/66 shadow-[0_8px_28px_-10px_rgba(85,91,145,0.45),inset_0_-1px_0_rgba(255,255,255,0.28)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-6 sm:py-4 md:px-10">
          {/* Left: App Logo & Active Feature Context */}
          <div className="flex items-center gap-2.5 min-w-0 sm:gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              data-sfx="custom"
              onPointerEnter={() => prefetchModalChunk('aboutModal')}
              onFocus={() => prefetchModalChunk('aboutModal')}
              onClick={onOpenAboutCard}
              aria-expanded={isAboutOpen}
              aria-label="Open Sabarivasan G About Me Highlight Card"
              title="About Me"
              className="touch-press group relative inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/55 bg-gradient-to-br from-white/28 via-[#A78DBB]/35 to-[#555B91]/45 shadow-[0_6px_18px_-4px_rgba(85,91,145,0.5),inset_0_1px_0_rgba(255,255,255,0.6)] transition-all duration-200 hover:border-[#E0AD9B] hover:shadow-[0_0_20px_-2px_rgba(224,173,155,0.65)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0AD9B]"
            >
              <picture className="contents">
                <source srcSet="/assets/portal-logo.webp" type="image/webp" />
                <img
                  src="/assets/portal-logo.png"
                  alt="Sabarivasan G portfolio portal emblem"
                  width={28}
                  height={28}
                  decoding="async"
                  draggable={false}
                  className="header-logo-pulse h-7 w-7 object-contain drop-shadow-[0_0_8px_rgba(224,173,155,0.55)] transition-transform duration-200 group-hover:scale-105"
                />
              </picture>
            </motion.button>

            <span
              aria-hidden="true"
              className="inline-block h-4 w-px shrink-0 bg-white/35"
            />

            <div className="flex items-center gap-2 min-w-0">
              <span className="truncate font-kalam text-sm font-bold tracking-wide text-[#FFFFFF] drop-shadow-[0_1px_4px_rgba(85,91,145,0.45)]">
                {currentLabel}
              </span>
            </div>
          </div>

          {/* Right: Primary Navigation CTA (Sunlit Peach-Rose Liquid Glass Pill) */}
          <div className="flex shrink-0 items-center">
            <motion.button
              ref={menuButtonRef}
              type="button"
              whileTap={{ scale: 0.96 }}
              data-sfx="custom"
              onPointerEnter={prefetchAllNavigationChunks}
              onFocus={prefetchAllNavigationChunks}
              onClick={handleOpenMenu}
              aria-expanded={menuOpen}
              aria-controls="top-right-feature-menu"
              className="touch-press inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-2 rounded-xl border border-white/65 bg-gradient-to-r from-[#E0AD9B] via-[#D89E9D] to-[#C68F9E] px-4 py-2 text-xs font-bold text-[#2B2F57] shadow-[0_10px_24px_-6px_rgba(85,91,145,0.52),0_4px_16px_-4px_rgba(224,173,155,0.55),inset_0_1.5px_0_rgba(255,255,255,0.72)] transition-all duration-200 hover:brightness-105 hover:shadow-[0_12px_28px_-6px_rgba(85,91,145,0.6),0_6px_22px_-4px_rgba(224,173,155,0.72)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <MenuGridIcon className="h-4.5 w-4.5" />
              <span>Menu</span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Full-Window Blur Backdrop & Animated Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <div
            ref={menuDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio navigation menu"
            className="fixed inset-0 z-50"
          >
            {/* Full-viewport blurred frosted backdrop behind all menu options */}
            <motion.div
              aria-hidden="true"
              onClick={() => handleCloseMenu(closeButtonRef.current)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-0 bg-[#555B91]/55 backdrop-blur-xl cursor-pointer"
            />

            {/* Aligned Overlay Layer */}
            <div className="pointer-events-none relative z-10 mx-auto max-w-[1280px] px-4 py-3 sm:px-6 sm:py-4 md:px-10">
              {/* Top-Right Close Button aligned with Header Menu button */}
              <div className="flex justify-end">
                <motion.button
                  ref={closeButtonRef}
                  type="button"
                  data-sfx="custom"
                  onClick={(e) => handleCloseMenu(e.currentTarget)}
                  aria-label="Close menu"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
                  className="touch-press pointer-events-auto inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-2 rounded-xl border border-white/65 bg-gradient-to-r from-[#555B91] via-[#777BAF] to-[#A78DBB] px-4 py-2 text-xs font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(85,91,145,0.6),inset_0_1.5px_0_rgba(255,255,255,0.62)] transition-all duration-200 hover:from-[#C68F9E] hover:to-[#E0AD9B] hover:text-[#2B2F57] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0AD9B]"
                >
                  <CloseIcon className="h-4.5 w-4.5" />
                  <span>Close</span>
                </motion.button>
              </div>

              {/* Animated Liquid Glass Menu Panel */}
              <div className="mt-3 flex justify-end">
                <motion.nav
                  id="top-right-feature-menu"
                  aria-label="Portfolio sections menu"
                  initial={{ opacity: 0, y: -6, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.985 }}
                  transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
                  className="glass-surface-strong glass-accent-pink pointer-events-auto flex max-h-[calc(100dvh-5.5rem)] w-full flex-col overflow-hidden rounded-2xl p-2.5 sm:max-w-sm"
                >
                  <div className="shrink-0 border-b border-white/25 px-3 py-2.5">
                    <p className="font-caveat text-base font-normal tracking-wide text-[#FFE600]">
                      Portfolio Sections
                    </p>
                  </div>

                  <div className="mt-1.5 min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y">
                    <ul className="space-y-1">
                      {MENU_FEATURES.map((item, idx) => {
                        const isActive = activeFeature === item.id;
                        const IconComponent = item.icon;
                        return (
                          <motion.li
                            key={item.id}
                            initial={{ opacity: 0, x: 6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.08,
                              delay: idx * 0.006,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                          >
                            <button
                              type="button"
                              data-sfx="custom"
                              onPointerEnter={() => prefetchViewChunk(item.id)}
                              onFocus={() => prefetchViewChunk(item.id)}
                              onClick={() => handleChooseFeature(item.id)}
                              aria-current={isActive ? 'page' : undefined}
                              className={`touch-press group relative flex min-h-[48px] sm:min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0AD9B] ${
                                isActive
                                  ? 'border-white/65 bg-gradient-to-r from-[#E0AD9B]/40 via-[#C68F9E]/35 to-[#A78DBB]/30 text-[#FFFFFF] shadow-[0_10px_26px_-10px_rgba(85,91,145,0.55),inset_0_1px_0_rgba(255,255,255,0.55)]'
                                  : 'border-transparent text-[#F2EAF4] hover:border-white/30 hover:bg-white/15 hover:text-[#FFFFFF]'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`w-5 shrink-0 font-kalam text-xs tabular-nums transition-colors duration-200 ${
                                    isActive
                                      ? 'text-[#FFE8DD] font-bold'
                                      : 'text-[#E8DDEA] group-hover:text-[#FFE8DD]'
                                  }`}
                                >
                                  {item.number}
                                </span>

                                <span
                                  aria-hidden="true"
                                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border backdrop-blur-md transition-all duration-200 ${
                                    isActive
                                      ? 'scale-105 border-white/75 bg-gradient-to-br from-white/45 via-[#E0AD9B]/45 to-[#C68F9E]/35 shadow-[0_0_16px_-1px_rgba(224,173,155,0.65),inset_0_1px_0_rgba(255,255,255,0.65)]'
                                      : `${item.badgeStyle} ${item.hoverStyle} group-hover:scale-105`
                                  }`}
                                >
                                  <IconComponent
                                    className={`h-5 w-5 transition-transform duration-200 ${
                                      isActive
                                        ? item.activeIconGlow
                                        : item.iconHoverMotion
                                    }`}
                                  />
                                </span>

                                <div className="min-w-0">
                                  <div className="truncate font-kalam text-sm font-bold leading-tight text-[#FFFFFF]">
                                    {item.label}
                                  </div>
                                </div>
                              </div>

                              <ArrowRightIcon
                                className={`h-4 w-4 shrink-0 transition-all duration-200 ${
                                  isActive
                                    ? 'translate-x-0.5'
                                    : 'opacity-80 group-hover:translate-x-1 group-hover:opacity-100'
                                }`}
                              />
                            </button>
                          </motion.li>
                        );
                      })}
                    </ul>
                  </div>
                </motion.nav>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
