import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Download } from 'lucide-react';
import { getWebsiteResumeContent } from '../../data/websiteResumeContent';
import { FeatureId } from '../../types/portfolio';
import { SmartTooltip } from '../SmartTooltip';

const loadResumeDownloadPanel = () => import('../ResumeDownloadPanel');
const LazyResumeDownloadPanel = lazy(() =>
  loadResumeDownloadPanel().then((m) => ({ default: m.ResumeDownloadPanel }))
);
let resumePanelPrefetched = false;
function prefetchResumeDownloadPanel(): void {
  if (resumePanelPrefetched) return;
  resumePanelPrefetched = true;
  void loadResumeDownloadPanel().catch(() => {
    resumePanelPrefetched = false;
  });
}

interface ResumeViewProps {
  onNavigateFeature?: (feature: FeatureId) => void;
}

const PORTFOLIO_APP_LOGO_WEBP = '/assets/portal-logo.webp';

export function ResumeView({ onNavigateFeature }: ResumeViewProps) {
  const resume = getWebsiteResumeContent();
  const [isDownloadPanelOpen, setIsDownloadPanelOpen] = useState(false);
  const [hasOpenedDownloadPanel, setHasOpenedDownloadPanel] = useState(false);
  const handleCloseDownloadPanel = useCallback(() => {
    setIsDownloadPanelOpen(false);
  }, []);
  const sectionRef = useRef<HTMLElement | null>(null);
  const deskRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const paperRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);

  const fitResumePreview = useCallback(() => {
    const desk = deskRef.current;
    const stage = stageRef.current;
    const paper = paperRef.current;
    const section = sectionRef.current;
    if (!desk || !stage || !paper || typeof window === 'undefined') {
      return;
    }

    if (stage.style.getPropertyValue('--paper-transform')) {
      stage.style.removeProperty('--paper-transform');
      stage.style.removeProperty('--paper-w');
      stage.style.removeProperty('--paper-h');
      stage.style.removeProperty('--paper-natural-w');
    }

    const deskStyle = window.getComputedStyle(desk);
    const padX =
      (parseFloat(deskStyle.paddingLeft) || 0) +
      (parseFloat(deskStyle.paddingRight) || 0);
    const padY =
      (parseFloat(deskStyle.paddingTop) || 0) +
      (parseFloat(deskStyle.paddingBottom) || 0);

    const availW = Math.max(180, desk.clientWidth - padX);
    const naturalW = paper.offsetWidth;
    const naturalH = paper.offsetHeight;
    if (naturalW <= 0 || naturalH <= 0) return;

    const isDesktopFit = window.innerWidth >= 1024;
    let chosenW = availW;
    let chosenH = naturalH;
    let scale = Math.min(1, availW / naturalW);

    if (isDesktopFit) {
      const deskRect = desk.getBoundingClientRect();
      const deskTop = deskRect.top + window.scrollY;
      const siteFooterEl = document.querySelector('main + footer');
      const footerH = siteFooterEl
        ? siteFooterEl.getBoundingClientRect().height
        : 52;
      const sectionPadBottom = section
        ? parseFloat(window.getComputedStyle(section).paddingBottom) || 0
        : 24;
      const availH = Math.max(
        260,
        window.innerHeight - deskTop - footerH - sectionPadBottom - padY - 12
      );

      // Measure unscaled height at the container's inner width first
      const measureHeightAt = (widthPx: number) => {
        paper.style.width = `${Math.round(widthPx)}px`;
        return paper.offsetHeight;
      };

      const baseH = measureHeightAt(availW);
      chosenW = availW;
      chosenH = baseH;

      if (baseH > availH) {
        // Widen the natural broadsheet proportionally so text wraps into fewer lines
        // and uniform scaling fills the entire container width without large dark side margins.
        let low = availW;
        let high = Math.round(availW * 1.65);
        const highH = measureHeightAt(high);

        if (highH * (availW / high) <= availH) {
          let bestW = high;
          let bestH = highH;
          for (let i = 0; i < 6; i += 1) {
            const mid = Math.round((low + high) / 2);
            const midH = measureHeightAt(mid);
            if (midH * (availW / mid) <= availH) {
              bestW = mid;
              bestH = midH;
              high = mid;
            } else {
              low = mid;
            }
          }
          chosenW = bestW;
          chosenH = bestH;
        } else {
          chosenW = high;
          chosenH = highH;
        }
      }

      paper.style.width = '';
      scale = Math.min(availW / chosenW, availH / chosenH);
      scale = Math.max(0.5, Math.min(1, scale));
    }

    // Maintain exact original aspect ratio (contain behavior) with equal minimal side spacing
    if (scale < 0.998 || chosenW > availW + 0.5) {
      stage.style.setProperty('--paper-natural-w', `${Math.round(chosenW)}px`);
      stage.style.setProperty('--paper-transform', `scale(${scale.toFixed(4)})`);
      stage.style.setProperty('--paper-w', `${Math.floor(chosenW * scale)}px`);
      stage.style.setProperty('--paper-h', `${Math.ceil(chosenH * scale)}px`);
    }
  }, []);

  const scheduleFit = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      fitResumePreview();
    });
  }, [fitResumePreview]);

  useLayoutEffect(() => {
    fitResumePreview();

    const handleResize = () => scheduleFit();
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });
    window.visualViewport?.addEventListener('resize', handleResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      if (deskRef.current) observer.observe(deskRef.current);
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
  }, [fitResumePreview, scheduleFit]);

  useEffect(() => {
    scheduleFit();
  }, [isDownloadPanelOpen, scheduleFit]);

  return (
    <section
      ref={sectionRef}
      className="mx-auto flex w-full max-w-[96%] flex-1 flex-col overflow-x-clip px-3 pt-3 pb-24 sm:max-w-[94%] sm:px-5 sm:pt-4 sm:pb-28 lg:max-w-[90%] lg:justify-center lg:px-6 lg:pt-3 lg:pb-10 xl:max-w-[min(88%,1520px)]"
    >
      {/* Top Section Header */}
      <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/25 pb-2.5 sm:mb-4 sm:pb-3 lg:mb-2 lg:pb-2">
        <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
          07 · Official Resume
        </p>

        <SmartTooltip text="Download Resume PDF" suppressed={isDownloadPanelOpen}>
          {(tooltipProps) => (
            <button
              {...tooltipProps}
              type="button"
              onPointerEnter={prefetchResumeDownloadPanel}
              onFocus={prefetchResumeDownloadPanel}
              onClick={() => {
                setHasOpenedDownloadPanel(true);
                setIsDownloadPanelOpen((open) => !open);
              }}
              aria-expanded={isDownloadPanelOpen}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#C8FF00]/65 bg-[#081C1D]/85 px-3.5 py-1.5 font-kalam text-sm font-bold text-[#C8FF00] shadow-[0_6px_18px_-8px_rgba(200,255,0,0.4)] backdrop-blur-md transition-all duration-150 hover:border-[#C8FF00] hover:bg-[#C8FF00] hover:text-[#081C1D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Download</span>
            </button>
          )}
        </SmartTooltip>
      </div>

      {/* Floating Resume PDF Studio Modal (Strictly opened from Resume section) */}
      {hasOpenedDownloadPanel && (
        <Suspense fallback={null}>
          <LazyResumeDownloadPanel
            isOpen={isDownloadPanelOpen}
            onClose={handleCloseDownloadPanel}
          />
        </Suspense>
      )}

      {/* Liquid Glass Desk Framing the Full-Width Tilted Newspaper Stack */}
      <div
        ref={deskRef}
        className="newspaper-desk newspaper-desk-fit relative overflow-x-clip rounded-2xl border border-white/35 px-2 py-2.5 sm:px-3 sm:py-3 lg:px-3 lg:py-2.5"
      >
        <div ref={stageRef} className="newspaper-stage-fit relative z-10 w-full">
          <div
            ref={paperRef}
            className="newspaper-stack-fit mx-auto"
          >
            {/* Layered, Tilted Off-White Paper Backing Sheets */}
            <div
              aria-hidden="true"
              className="newspaper-sheet-layer pointer-events-none absolute inset-0 rounded-[2px] bg-[#E5E0D5] -rotate-[0.9deg] -translate-x-1 -translate-y-0.5 sm:-rotate-[1deg] sm:-translate-x-1 sm:-translate-y-0.5 lg:-rotate-[0.45deg] lg:-translate-x-1 lg:-translate-y-0.5"
            />
            <div
              aria-hidden="true"
              className="newspaper-sheet-layer pointer-events-none absolute inset-0 rounded-[2px] bg-[#ECE8DE] rotate-[0.8deg] translate-x-1 translate-y-0.5 sm:rotate-[0.9deg] sm:translate-x-1 sm:translate-y-0.5 lg:rotate-[0.4deg] lg:translate-x-1 lg:translate-y-0.5"
            />
            <div
              aria-hidden="true"
              className="newspaper-sheet-layer pointer-events-none absolute inset-0 hidden rounded-[2px] bg-[#F0ECE3] -rotate-[0.5deg] translate-x-0.5 -translate-y-0.5 sm:block lg:-rotate-[0.25deg]"
            />

            {/* Single-Screen Foreground Cream Newspaper Broadsheet */}
            <motion.article
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Sabarivasan G Single-Page Newspaper Resume"
              data-resume-live-root="true"
              className="newspaper-sheet-front relative rounded-[2px] px-3 py-2 text-[#141414] sm:px-5 sm:py-3 md:-rotate-[0.2deg] lg:rotate-0 lg:px-[clamp(1rem,1.4vw,1.5rem)] lg:py-[clamp(0.4rem,0.75dvh,0.7rem)]"
            >
              {/* Subtle Newsprint Grain Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 opacity-[0.045] [background-image:radial-gradient(rgba(20,20,20,0.42)_0.6px,transparent_0.6px)] [background-size:4px_4px]"
              />

              <div className="relative z-10">
                {/* Top Double Rule & Dateline Bar */}
                <div className="border-t-[2px] border-[#1A1A1A] pt-[2px]">
                  <div className="border-t border-[#1A1A1A] border-b border-[#1A1A1A]/75 py-0.5 lg:py-[clamp(0.15rem,0.35dvh,0.3rem)]">
                    <div className="flex items-center justify-between gap-2 text-[#222222]">
                      <span
                        data-resume-field="datelineLeft"
                        className="font-news-body text-[9.5px] sm:text-[11px] lg:text-[clamp(10.5px,min(1.32dvh,0.82vw),12.5px)]"
                      >
                        {resume.copy.datelineLeft}
                      </span>

                      <span
                        data-resume-field="datelineRight"
                        className="font-news-body text-[9.5px] italic sm:text-[11px] lg:text-[clamp(10.5px,min(1.32dvh,0.82vw),12.5px)]"
                      >
                        {resume.copy.datelineRight}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Prominent Newspaper Masthead */}
                <header className="text-center">
                  <h1
                    data-resume-field="masthead"
                    className="font-news-masthead pt-1 pb-0.5 text-[1.6rem] font-black tracking-[0.04em] text-[#111111] uppercase leading-[0.94] sm:text-[2.25rem] lg:pt-[clamp(0.2rem,0.55dvh,0.45rem)] lg:pb-[clamp(0.15rem,0.4dvh,0.3rem)] lg:text-[clamp(1.9rem,min(4.1dvh,2.75vw),2.75rem)]"
                  >
                    {resume.copy.masthead}
                  </h1>

                  <div className="border-t border-[#1A1A1A] border-b border-[#1A1A1A] py-0.5 lg:py-[clamp(0.12rem,0.3dvh,0.25rem)]">
                    <p
                      data-resume-field="subtitle"
                      className="font-news-body text-[9.5px] italic text-[#252525] sm:text-[11px] lg:text-[clamp(10.5px,min(1.42dvh,0.85vw),12.5px)]"
                    >
                      {resume.copy.subtitle}
                    </p>
                  </div>
                </header>

                {/* Responsive Single-Screen Broadsheet Grid:
                    - Mobile & Portrait Tablet (< lg): Full-width Hero Lead + App Logo over 2 balanced newspaper columns
                    - Desktop (>= lg): Balanced 3-Column Full-Width Broadsheet */}
                <div className="mt-2 grid grid-cols-2 items-start gap-2.5 sm:gap-4 lg:mt-[clamp(0.35rem,0.75dvh,0.6rem)] lg:grid-cols-[minmax(0,4.6fr)_minmax(0,3.8fr)_minmax(0,3.6fr)] lg:items-stretch lg:gap-0">
                  {/* COLUMN 1: Lead Story + App Logo + Education + Achievements */}
                  <div className="contents lg:flex lg:flex-col lg:justify-between lg:border-r lg:border-[#1A1A1A]/20 lg:pr-[clamp(0.75rem,1.2vw,1.15rem)]">
                    {/* Lead Feature Story + App Logo */}
                    <section
                      aria-labelledby="editorial-lead-heading"
                      className="col-span-2 grid grid-cols-12 items-center gap-2.5 border-b border-[#1A1A1A]/25 pb-2 sm:gap-3.5 sm:pb-2.5 lg:items-start lg:gap-2.5 lg:pb-[clamp(0.32rem,0.7dvh,0.55rem)]"
                    >
                      <div className="col-span-8 sm:col-span-9">
                        <p
                          data-resume-field="leadEyebrow"
                          className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#EC4186] uppercase sm:text-[9.5px] lg:text-[clamp(9px,min(1.15dvh,0.68vw),10.5px)]"
                        >
                          {resume.copy.leadEyebrow}
                        </p>
                        <h2
                          id="editorial-lead-heading"
                          data-resume-field="leadHeadline"
                          className="font-news-headline mt-0.5 text-[12.5px] font-extrabold tracking-[-0.02em] text-[#111111] uppercase leading-[1.08] sm:text-[16px] lg:text-[clamp(15px,min(2.05dvh,1.25vw),20px)]"
                        >
                          {resume.copy.leadHeadline}
                        </h2>
                        <p
                          data-resume-field="leadByline"
                          className="font-news-body mt-0.5 text-[8.5px] italic text-[#4D4D4D] sm:text-[10px] lg:mt-0.5 lg:text-[clamp(9.5px,min(1.22dvh,0.74vw),11.5px)]"
                        >
                          {resume.copy.leadByline}
                        </p>

                        <p className="font-news-body mt-1 text-[9.5px] leading-[1.34] text-[#1D1D1D] sm:text-[10.5px] sm:leading-[1.38] lg:mt-[clamp(0.2rem,0.45dvh,0.35rem)] lg:text-[clamp(10.5px,min(1.36dvh,0.78vw),12.5px)] lg:leading-[1.34]">
                          <strong
                            data-resume-field="careerObjectiveLabel"
                            className="font-bold text-[#111111]"
                          >
                            {resume.copy.careerObjectiveLabel}
                          </strong>{' '}
                          <span data-resume-field="careerObjectiveText">
                            {resume.copy.careerObjectiveText}
                          </span>
                        </p>

                        <p className="font-news-body mt-1 hidden text-[10px] leading-[1.36] text-[#2B2B2B] sm:block lg:mt-[clamp(0.18rem,0.38dvh,0.3rem)] lg:text-[clamp(10px,min(1.3dvh,0.75vw),12px)] lg:leading-[1.32]">
                          <strong
                            data-resume-field="academicFocusLabel"
                            className="font-bold text-[#111111]"
                          >
                            {resume.copy.academicFocusLabel}
                          </strong>{' '}
                          <span data-resume-field="academicFocusText">
                            {resume.copy.academicFocusText}
                          </span>
                        </p>
                      </div>

                      <figure className="col-span-4 flex flex-col items-center sm:col-span-3">
                        <div className="flex aspect-square w-full max-w-[92px] items-center justify-center rounded-xl border border-[#1A1A1A]/35 bg-gradient-to-br from-[#081C1D] via-[#081C1D] to-[#EC4186]/28 p-2 shadow-[0_3px_10px_rgba(8,28,29,0.22),inset_0_1px_0_rgba(255,255,255,0.32)] sm:max-w-[104px] lg:max-w-[108px] lg:p-2.5">
                          <picture className="contents">
                            <source srcSet={PORTFOLIO_APP_LOGO_WEBP} type="image/webp" />
                            <img
                              data-resume-logo-img="true"
                              src={resume.logoSrc}
                              alt={resume.copy.logoAlt}
                              width={120}
                              height={120}
                              loading="eager"
                              decoding="async"
                              draggable={false}
                              className="h-full w-full object-contain drop-shadow-[0_0_10px_rgba(200,255,0,0.45)]"
                            />
                          </picture>
                        </div>
                        <figcaption
                          data-resume-field="logoCaption"
                          className="font-news-body mt-1 text-center text-[8px] italic leading-tight text-[#4D4D4D] sm:text-[9px] lg:text-[clamp(8.5px,min(1.08dvh,0.66vw),10.5px)]"
                        >
                          {resume.copy.logoCaption}
                        </figcaption>
                      </figure>
                    </section>

                    {/* Lower Left (< lg) / Lower Column 1 (lg): Education + Achievements */}
                    <div className="col-span-1 space-y-2 border-r border-[#1A1A1A]/20 pr-2 sm:pr-3 lg:mt-[clamp(0.28rem,0.65dvh,0.5rem)] lg:flex lg:flex-1 lg:flex-col lg:justify-between lg:space-y-[clamp(0.3rem,0.65dvh,0.55rem)] lg:border-r-0 lg:pr-0">
                      {/* EDUCATION */}
                      <section aria-labelledby="resume-education-heading">
                        <p
                          data-resume-field="educationEyebrow"
                          className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#EC4186] uppercase lg:text-[clamp(9px,min(1.12dvh,0.68vw),10.5px)]"
                        >
                          {resume.headings.educationEyebrow}
                        </p>
                        <h2
                          id="resume-education-heading"
                          data-resume-field="educationHeading"
                          className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(11.5px,min(1.45dvh,0.88vw),13.5px)]"
                        >
                          {resume.headings.educationHeading}
                        </h2>

                        <div className="mt-1 divide-y divide-dotted divide-[#1A1A1A]/30 lg:mt-[clamp(0.18rem,0.4dvh,0.32rem)]">
                          {resume.education.map((edu) => (
                            <div
                              key={edu.title}
                              data-resume-edu-row="true"
                              className="flex items-start justify-between gap-2 py-1 first:pt-0 last:pb-0 lg:py-[clamp(0.16rem,0.38dvh,0.3rem)]"
                            >
                              <div className="min-w-0">
                                <h3
                                  data-resume-edu-heading="true"
                                  className="font-news-masthead text-[9.5px] font-bold leading-snug text-[#111111] sm:text-[11px] lg:text-[clamp(10.5px,min(1.36dvh,0.82vw),12.5px)]"
                                >
                                  {edu.title}
                                </h3>
                                <p
                                  data-resume-edu-institution="true"
                                  className="font-news-body text-[8px] italic leading-snug text-[#454545] sm:text-[9.5px] lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]"
                                >
                                  {edu.institution}
                                </p>
                              </div>
                              <span
                                data-resume-edu-score="true"
                                className="font-news-body shrink-0 border border-[#1A1A1A]/35 bg-[#EBE7DD] px-1.5 py-0.5 text-[8.5px] font-bold text-[#111111] tabular-nums sm:text-[9.5px] lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]"
                              >
                                {edu.score}
                              </span>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* ACHIEVEMENTS (shown below Education in Col 1 on Desktop >= lg) */}
                      <section
                        aria-labelledby="resume-achievements-heading"
                        className="hidden border-t border-[#1A1A1A]/20 pt-[clamp(0.25rem,0.58dvh,0.45rem)] lg:block"
                      >
                        <p
                          data-resume-field="achievementsEyebrow"
                          className="font-news-headline text-[9px] font-bold tracking-[0.12em] text-[#EC4186] uppercase lg:text-[clamp(9px,min(1.12dvh,0.68vw),10.5px)]"
                        >
                          {resume.headings.achievementsEyebrow}
                        </p>
                        <h2
                          id="resume-achievements-heading"
                          data-resume-field="achievementsHeading"
                          className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 font-extrabold tracking-tight text-[#111111] uppercase lg:text-[clamp(11.5px,min(1.45dvh,0.88vw),13.5px)]"
                        >
                          {resume.headings.achievementsHeading}
                        </h2>

                        <ul
                          data-resume-list="achievements"
                          className="font-news-body mt-[clamp(0.18rem,0.4dvh,0.32rem)] space-y-[clamp(0.14rem,0.32dvh,0.26rem)] text-[#1D1D1D] lg:text-[clamp(10px,min(1.32dvh,0.78vw),12px)] lg:leading-[1.32]"
                        >
                          {resume.achievements.map((item) => (
                            <li
                              key={item.label}
                              data-resume-labeled-row="true"
                              className="flex items-start gap-1.5"
                            >
                              <span
                                aria-hidden="true"
                                className="text-[#EC4186]"
                              >
                                ▪
                              </span>
                              <span>
                                <strong
                                  data-resume-label="true"
                                  className="font-bold text-[#111111]"
                                >
                                  {item.label}
                                </strong>{' '}
                                <span data-resume-detail="true">{item.detail}</span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </section>

                      {/* PROJECTS (shown below Achievements in Col 1 on Desktop >= lg) */}
                      <section
                        aria-labelledby="resume-projects-heading"
                        className="hidden border-t border-[#1A1A1A]/20 pt-[clamp(0.22rem,0.5dvh,0.4rem)] lg:block"
                      >
                        <p
                          data-resume-field="projectsEyebrow"
                          className="font-news-headline text-[9px] font-bold tracking-[0.12em] text-[#EC4186] uppercase lg:text-[clamp(9px,min(1.12dvh,0.68vw),10.5px)]"
                        >
                          {resume.headings.projectsEyebrow}
                        </p>
                        <h2
                          id="resume-projects-heading"
                          data-resume-field="projectsHeading"
                          className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 font-extrabold tracking-tight text-[#111111] uppercase lg:text-[clamp(11.5px,min(1.45dvh,0.88vw),13.5px)]"
                        >
                          {resume.headings.projectsHeading}
                        </h2>

                        <ul
                          data-resume-list="projects"
                          className="font-news-body mt-[clamp(0.16rem,0.36dvh,0.28rem)] space-y-[clamp(0.12rem,0.28dvh,0.22rem)] text-[#1D1D1D] lg:text-[clamp(9.8px,min(1.26dvh,0.75vw),11.5px)] lg:leading-[1.28]"
                        >
                          {resume.projects.map((project) => (
                            <li
                              key={project.label}
                              data-resume-labeled-row="true"
                              className="flex items-start gap-1.5"
                            >
                              <span
                                aria-hidden="true"
                                className="text-[#EC4186]"
                              >
                                ▪
                              </span>
                              <span>
                                <strong
                                  data-resume-label="true"
                                  className="font-bold text-[#111111]"
                                >
                                  {project.label}
                                </strong>{' '}
                                <span data-resume-detail="true">{project.detail}</span>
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
                        <p
                          data-resume-field="certificationsEyebrow"
                          className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#EC4186] uppercase"
                        >
                          {resume.headings.certificationsEyebrow}
                        </p>
                        <h2
                          id="resume-certifications-mobile-heading"
                          data-resume-field="certificationsHeading"
                          className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px]"
                        >
                          {resume.headings.certificationsHeading}
                        </h2>

                        <ul
                          data-resume-list="certifications"
                          className="font-news-body mt-1 space-y-0.5 text-[8.5px] leading-[1.3] text-[#1D1D1D] sm:text-[9.5px]"
                        >
                          {resume.certifications.map((cert) => (
                            <li
                              key={cert.label}
                              data-resume-labeled-row="true"
                              className="flex items-start gap-1"
                            >
                              <span
                                aria-hidden="true"
                                className="text-[#EC4186]"
                              >
                                ▪
                              </span>
                              <span>
                                <strong
                                  data-resume-label="true"
                                  className="font-bold text-[#111111]"
                                >
                                  {cert.label}
                                </strong>{' '}
                                <span
                                  data-resume-detail="true"
                                  className="text-[#2D2D2D]"
                                >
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
                        <p
                          data-resume-field="learningEyebrow"
                          className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#EC4186] uppercase"
                        >
                          {resume.headings.learningEyebrow}
                        </p>
                        <h2
                          id="resume-learning-mobile-heading"
                          data-resume-field="learningHeading"
                          className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px]"
                        >
                          {resume.headings.learningHeading}
                        </h2>

                        <ul
                          data-resume-list="academicLearning"
                          className="font-news-body mt-1 grid grid-cols-1 gap-x-2 gap-y-0.5 text-[8.5px] leading-[1.32] text-[#1D1D1D] sm:grid-cols-2 sm:text-[9.5px]"
                        >
                          {resume.academicLearningTopics.map((topic) => (
                            <li key={topic} className="flex items-start gap-1">
                              <span
                                aria-hidden="true"
                                className="text-[#EC4186]"
                              >
                                ▪
                              </span>
                              <span data-resume-item="true">{topic}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    </div>
                  </div>

                  {/* COLUMN 2 (Desktop: Center — Certifications + Academic Learning) */}
                  <div className="contents lg:flex lg:flex-col lg:justify-between lg:border-r lg:border-[#1A1A1A]/20 lg:px-[clamp(0.75rem,1.2vw,1.15rem)]">
                    {/* CERTIFICATIONS & COURSES */}
                    <section
                      aria-labelledby="resume-certifications-heading"
                      className="hidden lg:block"
                    >
                      <p
                        data-resume-field="certificationsEyebrow"
                        className="font-news-headline text-[9px] font-bold tracking-[0.12em] text-[#EC4186] uppercase lg:text-[clamp(9px,min(1.12dvh,0.68vw),10.5px)]"
                      >
                        {resume.headings.certificationsEyebrow}
                      </p>
                      <h2
                        id="resume-certifications-heading"
                        data-resume-field="certificationsHeading"
                        className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 font-extrabold tracking-tight text-[#111111] uppercase lg:text-[clamp(11.5px,min(1.45dvh,0.88vw),13.5px)]"
                      >
                        {resume.headings.certificationsHeading}
                      </h2>

                      <ul
                        data-resume-list="certifications"
                        className="font-news-body mt-[clamp(0.18rem,0.42dvh,0.35rem)] divide-y divide-dotted divide-[#1A1A1A]/25 text-[#1D1D1D] lg:text-[clamp(10px,min(1.32dvh,0.78vw),12px)] lg:leading-[1.34]"
                      >
                        {resume.certifications.map((cert) => (
                          <li
                            key={cert.label}
                            data-resume-labeled-row="true"
                            className="flex items-start gap-1.5 py-[clamp(0.16rem,0.38dvh,0.32rem)] first:pt-0 last:pb-0"
                          >
                            <span
                              aria-hidden="true"
                              className="text-[#EC4186]"
                            >
                              ▪
                            </span>
                            <span>
                              <strong
                                data-resume-label="true"
                                className="font-bold text-[#111111]"
                              >
                                {cert.label}
                              </strong>{' '}
                              <span
                                data-resume-detail="true"
                                className="text-[#2D2D2D]"
                              >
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
                      className="hidden border-t border-[#1A1A1A]/20 pt-[clamp(0.25rem,0.58dvh,0.45rem)] lg:block"
                    >
                      <p
                        data-resume-field="learningEyebrow"
                        className="font-news-headline text-[9px] font-bold tracking-[0.12em] text-[#EC4186] uppercase lg:text-[clamp(9px,min(1.12dvh,0.68vw),10.5px)]"
                      >
                        {resume.headings.learningEyebrow}
                      </p>
                      <h2
                        id="resume-learning-heading"
                        data-resume-field="learningHeading"
                        className="font-news-headline border-b border-[#1A1A1A]/70 pb-0.5 font-extrabold tracking-tight text-[#111111] uppercase lg:text-[clamp(11.5px,min(1.45dvh,0.88vw),13.5px)]"
                      >
                        {resume.headings.learningHeading}
                      </h2>

                      <ul
                        data-resume-list="academicLearning"
                        className="font-news-body mt-[clamp(0.18rem,0.42dvh,0.35rem)] grid grid-cols-2 gap-x-2.5 gap-y-[clamp(0.14rem,0.32dvh,0.26rem)] text-[#1D1D1D] lg:text-[clamp(10px,min(1.28dvh,0.76vw),12px)] lg:leading-[1.3]"
                      >
                        {resume.academicLearningTopics.map((topic) => (
                          <li key={topic} className="flex items-start gap-1.5">
                            <span
                              aria-hidden="true"
                              className="text-[#EC4186]"
                            >
                              ▪
                            </span>
                            <span data-resume-item="true">{topic}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </div>

                  {/* COLUMN 3: Right Editorial Side Rail */}
                  <aside
                    aria-label="Resume Quick Links, Stats, Skills, Traits & Quote"
                    className="col-span-1 space-y-1.5 lg:flex lg:flex-col lg:justify-between lg:space-y-[clamp(0.22rem,0.5dvh,0.42rem)] lg:pl-[clamp(0.75rem,1.2vw,1.15rem)]"
                  >
                    {/* PORTFOLIO SECTIONS & CONTACT */}
                    <section aria-labelledby="resume-quicklinks-heading">
                      <p
                        data-resume-field="channelsEyebrow"
                        className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#EC4186] uppercase lg:text-[clamp(9px,min(1.12dvh,0.68vw),10.5px)]"
                      >
                        {resume.headings.channelsEyebrow}
                      </p>
                      <h2
                        id="resume-quicklinks-heading"
                        data-resume-field="channelsHeading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(11.5px,min(1.45dvh,0.88vw),13.5px)]"
                      >
                        {resume.headings.channelsHeading}
                      </h2>

                      {onNavigateFeature && (
                        <div className="font-news-body mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[8.5px] font-bold text-[#111111] sm:text-[9.5px] lg:gap-x-2 lg:gap-y-0.5 lg:text-[clamp(9.5px,min(1.22dvh,0.74vw),11.5px)]">
                          {resume.navLinks.map((nav, idx) => (
                            <span
                              key={nav.feature}
                              className="inline-flex items-center gap-1.5 lg:contents"
                            >
                              {idx > 0 && (
                                <span aria-hidden="true" className="text-[#1A1A1A]/40">
                                  ·
                                </span>
                              )}
                              <button
                                type="button"
                                data-resume-nav-label="true"
                                onClick={() => onNavigateFeature(nav.feature)}
                                className="font-news-body inline-flex min-h-[24px] min-w-[24px] items-center justify-start py-0.5 cursor-pointer transition-colors hover:text-[#EC4186] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#081C1D] lg:inline lg:min-h-0 lg:min-w-0 lg:py-0"
                              >
                                {nav.label}
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <dl className="font-news-body mt-1 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 gap-y-0.5 border-t border-dotted border-[#1A1A1A]/30 pt-1 text-[8px] text-[#262626] sm:text-[9px] lg:text-[clamp(9.5px,min(1.2dvh,0.73vw),11.2px)]">
                        <div className="col-span-2 flex flex-wrap items-baseline gap-1">
                          <dt
                            data-resume-field="emailLabel"
                            className="font-bold text-[#111111] uppercase"
                          >
                            {resume.copy.emailLabel}
                          </dt>
                          <dd className="min-w-0 break-all">
                            <span data-resume-field="emailValue">
                              {resume.copy.emailValue}
                            </span>
                          </dd>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <dt
                            data-resume-field="phoneLabel"
                            className="font-bold text-[#111111] uppercase"
                          >
                            {resume.copy.phoneLabel}
                          </dt>
                          <dd
                            data-resume-field="phoneValue"
                            className="tabular-nums"
                          >
                            {resume.copy.phoneValue}
                          </dd>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <dt
                            data-resume-field="locationLabel"
                            className="font-bold text-[#111111] uppercase"
                          >
                            {resume.copy.locationLabel}
                          </dt>
                          <dd data-resume-field="locationValue">
                            {resume.copy.locationValue}
                          </dd>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <dt
                            data-resume-field="githubLabel"
                            className="font-bold text-[#111111] uppercase"
                          >
                            {resume.copy.githubLabel}
                          </dt>
                          <dd>
                            <span
                              data-resume-field="githubHandle"
                              className="font-bold text-[#111111]"
                            >
                              {resume.copy.githubHandle}
                            </span>
                          </dd>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <dt
                            data-resume-field="linkedinLabel"
                            className="font-bold text-[#111111] uppercase"
                          >
                            {resume.copy.linkedinLabel}
                          </dt>
                          <dd>
                            <span
                              data-resume-field="linkedinValue"
                              className="font-bold text-[#111111]"
                            >
                              {resume.copy.linkedinValue}
                            </span>
                          </dd>
                        </div>
                      </dl>
                    </section>

                    {/* STATS / BY THE NUMBERS */}
                    <section
                      aria-labelledby="resume-stats-heading"
                      className="border-t border-[#1A1A1A]/25 pt-1.5 lg:pt-[clamp(0.2rem,0.48dvh,0.38rem)]"
                    >
                      <p
                        data-resume-field="statsEyebrow"
                        className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#EC4186] uppercase lg:text-[clamp(9px,min(1.12dvh,0.68vw),10.5px)]"
                      >
                        {resume.headings.statsEyebrow}
                      </p>
                      <h2
                        id="resume-stats-heading"
                        data-resume-field="statsHeading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(11.5px,min(1.45dvh,0.88vw),13.5px)]"
                      >
                        {resume.headings.statsHeading}
                      </h2>
                      <ul
                        data-resume-list="editorialStats"
                        className="font-news-body mt-0.5 space-y-0.5 text-[8.5px] font-bold text-[#151515] tabular-nums sm:text-[9.5px] lg:text-[clamp(10px,min(1.26dvh,0.75vw),11.5px)] lg:leading-[1.3]"
                      >
                        {resume.editorialStats.map((stat) => (
                          <li key={stat} data-resume-item="true">
                            {stat}
                          </li>
                        ))}
                      </ul>
                    </section>

                    {/* TECHNICAL SKILLS */}
                    <section
                      aria-labelledby="resume-skills-heading"
                      className="border-t border-[#1A1A1A]/25 pt-1.5 lg:pt-[clamp(0.2rem,0.48dvh,0.38rem)]"
                    >
                      <p
                        data-resume-field="skillsEyebrow"
                        className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#EC4186] uppercase lg:text-[clamp(9px,min(1.12dvh,0.68vw),10.5px)]"
                      >
                        {resume.headings.skillsEyebrow}
                      </p>
                      <h2
                        id="resume-skills-heading"
                        data-resume-field="skillsHeading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(11.5px,min(1.45dvh,0.88vw),13.5px)]"
                      >
                        {resume.headings.skillsHeading}
                      </h2>

                      <dl className="mt-0.5 space-y-0.5 lg:space-y-[clamp(0.1rem,0.24dvh,0.2rem)]">
                        {resume.technicalSkillGroups.map((group) => (
                          <div
                            key={group.label}
                            data-resume-skill-row="true"
                            className="font-news-body text-[8.5px] leading-[1.32] text-[#171717] sm:text-[9.5px] lg:text-[clamp(10px,min(1.26dvh,0.75vw),11.5px)] lg:leading-[1.3]"
                          >
                            <dt
                              data-resume-skill-label="true"
                              className="inline font-bold text-[#111111] uppercase"
                            >
                              {group.label}:{' '}
                            </dt>
                            <dd
                              data-resume-skill-items="true"
                              className="inline text-[#262626]"
                            >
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
                      <p
                        data-resume-field="achievementsEyebrow"
                        className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#EC4186] uppercase"
                      >
                        {resume.headings.achievementsEyebrow}
                      </p>
                      <h2
                        id="resume-achievements-mobile-heading"
                        data-resume-field="achievementsHeading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px]"
                      >
                        {resume.headings.achievementsHeading}
                      </h2>

                      <ul
                        data-resume-list="achievements"
                        className="font-news-body mt-0.5 space-y-0.5 text-[8.5px] leading-[1.3] text-[#1D1D1D] sm:text-[9.5px]"
                      >
                        {resume.achievements.map((item) => (
                          <li
                            key={item.label}
                            data-resume-labeled-row="true"
                            className="flex items-start gap-1"
                          >
                            <span
                              aria-hidden="true"
                              className="text-[#EC4186]"
                            >
                              ▪
                            </span>
                            <span>
                              <strong
                                data-resume-label="true"
                                className="font-bold text-[#111111]"
                              >
                                {item.label}
                              </strong>{' '}
                              <span data-resume-detail="true">{item.detail}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </section>

                    {/* PROJECTS (Mobile & Tablet < lg only, also shown in Col 1 on lg+) */}
                    <section
                      aria-labelledby="resume-projects-mobile-heading"
                      className="border-t border-[#1A1A1A]/25 pt-1.5 lg:hidden"
                    >
                      <p
                        data-resume-field="projectsEyebrow"
                        className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#EC4186] uppercase"
                      >
                        {resume.headings.projectsEyebrow}
                      </p>
                      <h2
                        id="resume-projects-mobile-heading"
                        data-resume-field="projectsHeading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px]"
                      >
                        {resume.headings.projectsHeading}
                      </h2>

                      <ul
                        data-resume-list="projects"
                        className="font-news-body mt-0.5 space-y-0.5 text-[8.5px] leading-[1.3] text-[#1D1D1D] sm:text-[9.5px]"
                      >
                        {resume.projects.map((project) => (
                          <li
                            key={project.label}
                            data-resume-labeled-row="true"
                            className="flex items-start gap-1"
                          >
                            <span
                              aria-hidden="true"
                              className="text-[#EC4186]"
                            >
                              ▪
                            </span>
                            <span>
                              <strong
                                data-resume-label="true"
                                className="font-bold text-[#111111]"
                              >
                                {project.label}
                              </strong>{' '}
                              <span data-resume-detail="true">{project.detail}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </section>

                    {/* SOFT SKILLS, STRENGTHS, INTERESTS & HOBBIES */}
                    <section
                      aria-labelledby="resume-traits-heading"
                      className="border-t border-[#1A1A1A]/25 pt-1.5 lg:pt-[clamp(0.2rem,0.48dvh,0.38rem)]"
                    >
                      <p
                        data-resume-field="traitsEyebrow"
                        className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#EC4186] uppercase lg:text-[clamp(9px,min(1.12dvh,0.68vw),10.5px)]"
                      >
                        {resume.headings.traitsEyebrow}
                      </p>
                      <h2
                        id="resume-traits-heading"
                        data-resume-field="traitsHeading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(11.5px,min(1.45dvh,0.88vw),13.5px)]"
                      >
                        {resume.headings.traitsHeading}
                      </h2>

                      <div className="font-news-body mt-0.5 space-y-0.5 text-[8px] leading-[1.3] text-[#1D1D1D] sm:text-[9px] lg:space-y-[clamp(0.1rem,0.24dvh,0.2rem)] lg:text-[clamp(9.5px,min(1.2dvh,0.72vw),11.5px)] lg:leading-[1.28]">
                        <p>
                          <strong
                            data-resume-field="softSkillsLabel"
                            className="font-bold text-[#111111] uppercase"
                          >
                            {resume.copy.softSkillsLabel}
                          </strong>{' '}
                          <span data-resume-traits="softSkills">
                            {resume.softSkills.join(' · ')}
                          </span>
                        </p>
                        <p>
                          <strong
                            data-resume-field="strengthsLabel"
                            className="font-bold text-[#111111] uppercase"
                          >
                            {resume.copy.strengthsLabel}
                          </strong>{' '}
                          <span data-resume-traits="strengths">
                            {resume.strengths.join(' · ')}
                          </span>
                        </p>
                        <p>
                          <strong
                            data-resume-field="interestsLabel"
                            className="font-bold text-[#111111] uppercase"
                          >
                            {resume.copy.interestsLabel}
                          </strong>{' '}
                          <span data-resume-traits="interests">
                            {resume.interests.join(' · ')}
                          </span>
                        </p>
                        <p>
                          <strong
                            data-resume-field="hobbiesLabel"
                            className="font-bold text-[#111111] uppercase"
                          >
                            {resume.copy.hobbiesLabel}
                          </strong>{' '}
                          <span data-resume-traits="hobbies">
                            {resume.hobbies.join(' · ')}
                          </span>
                        </p>
                      </div>
                    </section>

                    {/* QUOTE / LEARNING PHILOSOPHY */}
                    <section
                      aria-labelledby="resume-quote-heading"
                      className="border-t border-[#1A1A1A]/25 pt-1.5 lg:pt-[clamp(0.2rem,0.48dvh,0.38rem)]"
                    >
                      <p
                        data-resume-field="quoteEyebrow"
                        className="font-news-headline text-[8.5px] font-bold tracking-[0.12em] text-[#EC4186] uppercase lg:text-[clamp(9px,min(1.12dvh,0.68vw),10.5px)]"
                      >
                        {resume.headings.quoteEyebrow}
                      </p>
                      <h2
                        id="resume-quote-heading"
                        data-resume-field="quoteHeading"
                        className="font-news-headline text-[10.5px] font-extrabold tracking-tight text-[#111111] uppercase sm:text-[12px] lg:text-[clamp(11.5px,min(1.45dvh,0.88vw),13.5px)]"
                      >
                        {resume.headings.quoteHeading}
                      </h2>

                      <blockquote
                        data-resume-field="quoteText"
                        className="font-news-body mt-0.5 border-t border-[#1A1A1A]/20 pt-1 text-[8.5px] italic leading-[1.34] text-[#1A1A1A] sm:text-[9.5px] lg:text-[clamp(9.8px,min(1.24dvh,0.74vw),11.5px)] lg:leading-[1.32]"
                      >
                        {resume.copy.quoteText}
                      </blockquote>
                    </section>
                  </aside>
                </div>

                {/* Bottom Closing Double Ink Rule */}
                <footer className="mt-2 border-t border-[#1A1A1A] pt-[2px] lg:mt-[clamp(0.3rem,0.65dvh,0.5rem)]">
                  <div className="flex items-center justify-between gap-2 border-t-[2px] border-[#1A1A1A] pt-1 text-[8.5px] text-[#3D3D3D] sm:text-[9.5px] lg:text-[clamp(9.5px,min(1.18dvh,0.72vw),11px)]">
                    <span
                      data-resume-field="footerLeft"
                      className="font-news-body italic"
                    >
                      {resume.copy.footerLeft}
                    </span>
                    <span
                      data-resume-field="footerRight"
                      className="font-news-body font-bold tracking-wider uppercase"
                    >
                      {resume.copy.footerRight}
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
