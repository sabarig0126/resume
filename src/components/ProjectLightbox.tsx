import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { toAvifUrl, toResponsiveItemImageSrcSets } from '../lib/assetPreloader';
import { triggerCrystalBurst } from '../lib/glassEffects';
import { CloseIcon } from './NextGenIcons';
import { PortfolioItem } from '../types/portfolio';
import { ProjectImageReveal } from './ProjectImageReveal';
import { ResilientImage } from './ResilientImage';

interface ProjectLightboxProps {
  item: PortfolioItem | null;
  onClose: () => void;
}

export function ProjectLightbox({ item, onClose }: ProjectLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!item) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.setAttribute('aria-hidden', 'true');
      rootEl.inert = true;
    }
    window.dispatchEvent(
      new CustomEvent('portfolio:overlay-blur', {
        detail: { id: 'project-lightbox', active: true },
      })
    );

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerCrystalBurst(closeButtonRef.current, 'dissolve');
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el === closeButtonRef.current);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown, true);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      if (rootEl) {
        rootEl.removeAttribute('aria-hidden');
        rootEl.inert = false;
      }
      window.dispatchEvent(
        new CustomEvent('portfolio:overlay-blur', {
          detail: { id: 'project-lightbox', active: false },
        })
      );
      previousFocusRef.current?.focus?.();
    };
  }, [item]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081C1D]/76 p-3 backdrop-blur-xl sm:p-6 md:p-10"
          onClick={() => {
            triggerCrystalBurst(closeButtonRef.current, 'dissolve');
            onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, scale: 0.97, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.1, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface-strong glass-accent-pink relative flex max-h-[92dvh] w-full max-w-[1120px] flex-col overflow-hidden rounded-2xl text-[#FFFFFF]"
          >
            <button
              ref={closeButtonRef}
              type="button"
              data-sfx="custom"
              onClick={(e) => {
                triggerCrystalBurst(e.currentTarget, 'dissolve');
                onClose();
              }}
              aria-label="Close item viewer"
              className="touch-press absolute right-3 top-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186] sm:right-4 sm:top-4"
            >
              <CloseIcon surface="dark" tone="silver" className="h-5 w-5" />
            </button>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain touch-pan-y lg:grid lg:grid-cols-12 lg:overflow-hidden">
          {/* Left Plate: Uploaded Image OR Typographic Slide Plate */}
          <div
            className={`flex flex-col bg-gradient-to-br from-[#081C1D]/95 via-[#081C1D]/92 to-[#EC4186]/16 px-4 pt-16 pb-5 sm:px-8 sm:pt-16 sm:pb-8 lg:col-span-6 lg:p-10 ${
              item.imageUrl ? 'justify-center' : 'justify-between'
            }`}
          >
            {item.imageUrl ? (
              (() => {
                const responsiveSrcSets = toResponsiveItemImageSrcSets(item.imageUrl);
                const intrinsicWidth = item.imageUrl.includes('/assets/organizations/')
                  ? 560
                  : item.imageUrl.includes('/assets/certificates/')
                    ? 1400
                    : 1672;
                const intrinsicHeight = item.imageUrl.includes('/assets/organizations/')
                  ? 280
                  : item.imageUrl.includes('/assets/certificates/')
                    ? 990
                    : 941;

                return (
                  <ProjectImageReveal
                    className={`aspect-[16/10] w-full rounded-xl border border-white/35 shadow-[0_20px_50px_-16px_rgba(8,28,29,0.68)] ${
                      item.imageUrl.includes('/assets/certificates/') ||
                      item.imageUrl.includes('/assets/organizations/')
                        ? 'bg-white p-3'
                        : 'bg-[#081C1D]/60'
                    }`}
                  >
                    {item.badgeLogoUrl ? (
                      <div className="flex h-full w-full items-center justify-center">
                        <div className="relative aspect-[16/9] max-h-full w-full max-w-full overflow-hidden">
                          <ResilientImage
                            src={item.imageUrl}
                            srcSet={responsiveSrcSets.webpSrcSet}
                            avifSrcSet={responsiveSrcSets.avifSrcSet}
                            sizes="(max-width: 1023px) 92vw, 500px"
                            alt={item.imageAlt ?? item.title}
                            fallbackTitle={item.title}
                            width={intrinsicWidth}
                            height={intrinsicHeight}
                            loading="eager"
                            fetchPriority="high"
                            className="h-full w-full object-contain"
                          />
                          <span className="pointer-events-none absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/85 bg-white p-1 shadow-[0_6px_18px_rgba(8,28,29,0.48),0_0_0_2px_rgba(255,255,255,0.45)] sm:h-11 sm:w-11">
                            <picture className="contents">
                              {toAvifUrl(item.badgeLogoUrl) && (
                                <source srcSet={toAvifUrl(item.badgeLogoUrl)} type="image/avif" />
                              )}
                              <img
                                src={item.badgeLogoUrl}
                                alt={item.badgeLogoAlt ?? `${item.title} logo`}
                                width={44}
                                height={44}
                                className="h-full w-full object-contain"
                                loading="eager"
                                decoding="async"
                              />
                            </picture>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <ResilientImage
                        src={item.imageUrl}
                        srcSet={responsiveSrcSets.webpSrcSet}
                        avifSrcSet={responsiveSrcSets.avifSrcSet}
                        sizes="(max-width: 1023px) 92vw, 500px"
                        alt={item.imageAlt ?? item.title}
                        fallbackTitle={item.title}
                        width={intrinsicWidth}
                        height={intrinsicHeight}
                        loading="eager"
                        fetchPriority="high"
                        className="h-full w-full object-contain"
                      />
                    )}
                  </ProjectImageReveal>
                );
              })()
            ) : (
              <div className="flex h-full flex-col justify-between py-2">
                <div className="flex items-baseline justify-between border-b border-white/25 pb-4">
                  <span className="font-kalam text-sm font-semibold text-[#EC4186] tabular-nums">
                    Record {item.indexNumber}
                  </span>
                  <span className="font-caveat text-lg font-normal tracking-wide text-[#FEF309]">
                    {item.category}
                  </span>
                </div>

                <div className="my-5 sm:my-8">
                  <p className="font-caveat text-lg font-normal tracking-wide text-[#FEF309]">
                    {item.organization}
                  </p>
                  <h3 className="mt-2 font-road-rage text-3xl font-normal tracking-wide text-[#FF3B30] sm:text-5xl [text-wrap:balance]">
                    {item.title}
                  </h3>
                  <p className="mt-4 font-kalam text-[15.5px] leading-relaxed text-[#FFFFFF]/88 sm:text-base">
                    {item.summary}
                  </p>
                </div>

                <div className="border-t border-white/25 pt-4 font-kalam text-sm text-[#EC4186] tabular-nums">
                  {item.specs.credentialOrOutcome} · {item.location}
                </div>
              </div>
            )}
          </div>

          {/* Right: Structured Details */}
          <div className="flex min-h-0 flex-col justify-between border-t border-white/25 bg-[#081C1D]/88 p-4 sm:p-8 lg:col-span-6 lg:overflow-y-auto lg:border-l lg:border-t-0">
            <div>
              <div className="flex flex-wrap items-baseline gap-2 font-kalam text-sm text-[#FFFFFF]/85 lg:pr-12">
                <span className="font-kalam font-bold tabular-nums text-[#EC4186]">
                  {item.indexNumber}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#FFFFFF] font-semibold">{item.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-kalam tabular-nums text-[#FFFFFF]/85">
                  {item.timeframe}
                </span>
              </div>

              <h2
                id="lightbox-title"
                className="mt-3 font-road-rage text-3xl font-normal tracking-wide text-[#FF3B30] sm:text-4xl [text-wrap:balance]"
              >
                {item.title}
              </h2>

              <p className="mt-1 font-kalam text-[15.5px] text-[#FFFFFF]/85 sm:text-base">
                {item.organization} — {item.location}
              </p>

              <p className="mt-6 font-kalam text-[15.5px] leading-relaxed text-[#FFFFFF]/95 sm:text-base">
                {item.details}
              </p>

              {/* Key Highlights */}
              <div className="mt-6 border-t border-white/25 pt-5">
                <h3 className="font-caveat text-xl font-normal tracking-wide text-[#FEF309] sm:text-2xl">
                  Key Highlights
                </h3>
                <ul className="mt-3 space-y-2 font-kalam text-[15.5px] text-[#FFFFFF] sm:text-base">
                  {item.highlights.map((hl) => (
                    <li key={hl} className="flex items-baseline gap-2.5">
                      <span aria-hidden="true" className="text-[#EC4186]">
                        —
                      </span>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Credential Metadata */}
              <div className="mt-6 border-t border-white/25 pt-5">
                <h3 className="font-caveat text-xl font-normal tracking-wide text-[#FEF309] sm:text-2xl">
                  Credential &amp; Context
                </h3>
                <dl className="mt-3 grid grid-cols-1 gap-3 font-kalam text-[15px] sm:grid-cols-2 sm:text-base">
                  <div>
                    <dt className="font-kalam text-[13px] text-[#FFFFFF]/78 sm:text-sm">
                      Issuer / Institution
                    </dt>
                    <dd className="mt-0.5 font-kalam text-[#FFFFFF]">
                      {item.specs.issuerOrContext}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-kalam text-[13px] text-[#FFFFFF]/78 sm:text-sm">Focus Area</dt>
                    <dd className="mt-0.5 font-kalam text-[#FFFFFF]">
                      {item.specs.focusArea}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-kalam text-[13px] text-[#FFFFFF]/78 sm:text-sm">Outcome / Scope</dt>
                    <dd className="mt-0.5 font-kalam font-semibold text-[#C8FF00] tabular-nums">
                      {item.specs.credentialOrOutcome}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-kalam text-[13px] text-[#FFFFFF]/78 sm:text-sm">Location</dt>
                    <dd className="mt-0.5 font-kalam text-[#FFFFFF]">
                      {item.specs.location}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-8 border-t border-white/25 pt-5 font-kalam text-sm text-[#FFFFFF]/85">
              <span className="text-[#EC4186]">Portfolio</span> Record
            </div>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
