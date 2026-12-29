import {
  Suspense,
  lazy,
  type MouseEvent,
  type PointerEvent,
  type TouchEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download } from 'lucide-react';
import {
  getWebsitePortfolioSlides,
  PORTFOLIO_SLIDE_WATERMARK_PNG,
  type WebsitePortfolioSlideData,
} from '../../data/websitePortfolioSlides';
import { SmartTooltip } from '../SmartTooltip';

const loadPortfolioPptxDownloadPanel = () => import('../PortfolioPptxDownloadPanel');
const LazyPortfolioPptxDownloadPanel = lazy(() =>
  loadPortfolioPptxDownloadPanel().then((m) => ({
    default: m.PortfolioPptxDownloadPanel,
  }))
);
let pptxPanelPrefetched = false;
function prefetchPortfolioPptxDownloadPanel(): void {
  if (pptxPanelPrefetched) return;
  pptxPanelPrefetched = true;
  void loadPortfolioPptxDownloadPanel().catch(() => {
    pptxPanelPrefetched = false;
  });
}

interface PortfolioPdfViewProps {
  onReturnPreviousView?: () => void;
}

const TOTAL_SLIDES = 13;
const TV_STAGE_WIDTH = 960;
const TV_STAGE_HEIGHT = 540;
const AUTO_ADVANCE_INTERVAL_MS = 4500;
const REMOTE_DIGIT_TIMEOUT_MS = 2500;
const REMOTE_FEEDBACK_TIMEOUT_MS = 1500;

const REMOTE_KEYPAD_ROWS: ReadonlyArray<ReadonlyArray<string>> = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

const SLIDE_MOTION_VARIANTS = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 32 : -32,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -32 : 32,
  }),
};

interface TvViewportState {
  isPortrait: boolean;
  isMobile: boolean;
  isDesktop: boolean;
}

function readTvViewportState(): TvViewportState {
  if (typeof window === 'undefined') {
    return { isPortrait: false, isMobile: false, isDesktop: true };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const shortSide = Math.min(width, height);

  const portraitMql = window.matchMedia?.('(orientation: portrait)');
  const fineHoverMql = window.matchMedia?.('(hover: hover) and (pointer: fine)');
  const desktopWidthMql = window.matchMedia?.('(min-width: 1024px)');

  const isPortrait = portraitMql ? portraitMql.matches : height >= width;
  const hasFineHover = fineHoverMql ? fineHoverMql.matches : width >= 1024;
  const meetsDesktopWidth = desktopWidthMql
    ? desktopWidthMql.matches
    : width >= 1024;

  const isDesktop = hasFineHover && meetsDesktopWidth;
  const isMobile = !isDesktop && shortSide < 600;

  return { isPortrait, isMobile, isDesktop };
}

function useTvViewport(): TvViewportState {
  const [viewport, setViewport] = useState<TvViewportState>(() =>
    readTvViewportState()
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const update = () => {
      const next = readTvViewportState();
      setViewport((prev) =>
        prev.isPortrait === next.isPortrait &&
        prev.isMobile === next.isMobile &&
        prev.isDesktop === next.isDesktop
          ? prev
          : next
      );
    };

    const queries = [
      window.matchMedia?.('(orientation: portrait)'),
      window.matchMedia?.('(hover: hover) and (pointer: fine)'),
      window.matchMedia?.('(min-width: 1024px)'),
    ].filter((q): q is MediaQueryList => Boolean(q));

    update();

    queries.forEach((mql) => {
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', update);
      } else if (typeof mql.addListener === 'function') {
        mql.addListener(update);
      }
    });

    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);

    return () => {
      queries.forEach((mql) => {
        if (typeof mql.removeEventListener === 'function') {
          mql.removeEventListener('change', update);
        } else if (typeof mql.removeListener === 'function') {
          mql.removeListener(update);
        }
      });
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return viewport;
}

export function PortfolioPdfView(_props: PortfolioPdfViewProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isDesktopAutoPlay, setIsDesktopAutoPlay] = useState(true);
  const [isPptxPanelOpen, setIsPptxPanelOpen] = useState(false);
  const [hasOpenedPptxPanel, setHasOpenedPptxPanel] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  const [digitBuffer, setDigitBuffer] = useState('');
  const [remoteError, setRemoteError] = useState<string | null>(null);

  const handleClosePptxPanel = useCallback(() => {
    setIsPptxPanelOpen(false);
  }, []);

  const { isPortrait, isMobile, isDesktop } = useTvViewport();
  const isTablet = !isMobile && !isDesktop;

  // Automatic playback policy per device:
  // - Paused whenever prefers-reduced-motion is active, the tab is hidden, or the PPTX Studio modal is open
  // - Mobile & Tablet: ON continuously otherwise
  // - Desktop/Laptop: ON by default until stopped/interacted with via remote
  const isAutoPlayActive =
    !prefersReducedMotion &&
    !isTabHidden &&
    !isPptxPanelOpen &&
    (isDesktop ? isDesktopAutoPlay : true);

  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastSwipeAtRef = useRef(0);
  const screenRef = useRef<HTMLDivElement | null>(null);
  const stageHostRef = useRef<HTMLDivElement | null>(null);
  const remoteContainerRef = useRef<HTMLDivElement | null>(null);

  const slideIndexRef = useRef(slideIndex);
  slideIndexRef.current = slideIndex;
  const digitBufferRef = useRef(digitBuffer);
  digitBufferRef.current = digitBuffer;
  const remoteErrorRef = useRef(remoteError);
  remoteErrorRef.current = remoteError;
  const digitTimerRef = useRef<number | null>(null);
  const errorTimerRef = useRef<number | null>(null);

  // Measure actual inner TV screen dimensions and fit canonical 960x540 stage cleanly (object-fit: contain)
  useLayoutEffect(() => {
    const screenEl = screenRef.current;
    const stageEl = stageHostRef.current;
    if (!screenEl || !stageEl) return;

    const applyContainScale = () => {
      const innerWidth = screenEl.clientWidth;
      const innerHeight = screenEl.clientHeight;
      if (innerWidth <= 0 || innerHeight <= 0) return;
      const scale = Math.min(
        innerWidth / TV_STAGE_WIDTH,
        innerHeight / TV_STAGE_HEIGHT
      );
      stageEl.style.setProperty('--tv-scale', scale.toFixed(6));
    };

    applyContainScale();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => {
        applyContainScale();
      });
      observer.observe(screenEl);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', applyContainScale);
    window.addEventListener('orientationchange', applyContainScale);
    return () => {
      window.removeEventListener('resize', applyContainScale);
      window.removeEventListener('orientationchange', applyContainScale);
    };
  }, [isPortrait, isMobile, isDesktop]);

  const clearDigitTimer = useCallback(() => {
    if (digitTimerRef.current !== null) {
      window.clearTimeout(digitTimerRef.current);
      digitTimerRef.current = null;
    }
  }, []);

  const clearErrorTimer = useCallback(() => {
    if (errorTimerRef.current !== null) {
      window.clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
  }, []);

  const clearRemoteState = useCallback(() => {
    clearDigitTimer();
    clearErrorTimer();
    digitBufferRef.current = '';
    remoteErrorRef.current = null;
    setDigitBuffer('');
    setRemoteError(null);
  }, [clearDigitTimer, clearErrorTimer]);

  const showRemoteFeedback = useCallback(
    (message: string) => {
      clearErrorTimer();
      remoteErrorRef.current = message;
      setRemoteError(message);
      errorTimerRef.current = window.setTimeout(() => {
        errorTimerRef.current = null;
        remoteErrorRef.current = null;
        setRemoteError(null);
      }, REMOTE_FEEDBACK_TIMEOUT_MS);
    },
    [clearErrorTimer]
  );

  const commitSlideNumber = useCallback(
    (rawBuffer: string) => {
      clearDigitTimer();
      const trimmed = rawBuffer.trim();
      digitBufferRef.current = '';
      setDigitBuffer('');

      if (!trimmed) return;

      const parsed = Number.parseInt(trimmed, 10);
      if (Number.isNaN(parsed) || parsed < 1 || parsed > TOTAL_SLIDES) {
        showRemoteFeedback(`1–${TOTAL_SLIDES} ONLY`);
        return;
      }

      clearErrorTimer();
      remoteErrorRef.current = null;
      setRemoteError(null);

      // Selecting a slide manually stops automatic playback until PLAY is pressed
      if (isDesktop) {
        setIsDesktopAutoPlay(false);
      }

      const targetIndex = parsed - 1;
      if (targetIndex !== slideIndexRef.current) {
        setDirection(targetIndex > slideIndexRef.current ? 1 : -1);
        setSlideIndex(targetIndex);
      }
    },
    [clearDigitTimer, clearErrorTimer, isDesktop, showRemoteFeedback]
  );

  const scheduleDigitAutoCommit = useCallback(
    (nextBuffer: string) => {
      clearDigitTimer();
      if (!nextBuffer) return;
      digitTimerRef.current = window.setTimeout(() => {
        digitTimerRef.current = null;
        commitSlideNumber(digitBufferRef.current);
      }, REMOTE_DIGIT_TIMEOUT_MS);
    },
    [clearDigitTimer, commitSlideNumber]
  );

  const handleDigitInput = useCallback(
    (digit: string) => {
      if (!/^[0-9]$/.test(digit)) return;
      clearErrorTimer();
      remoteErrorRef.current = null;
      setRemoteError(null);

      if (isDesktop) {
        setIsDesktopAutoPlay(false);
      }

      const prev = digitBufferRef.current;
      const next = prev.length >= 2 ? digit : `${prev}${digit}`;
      digitBufferRef.current = next;
      setDigitBuffer(next);
      scheduleDigitAutoCommit(next);
    },
    [clearErrorTimer, isDesktop, scheduleDigitAutoCommit]
  );

  const handleBackspaceRemote = useCallback(() => {
    const prev = digitBufferRef.current;
    if (!prev) return;
    const next = prev.slice(0, -1);
    digitBufferRef.current = next;
    setDigitBuffer(next);
    if (next) {
      scheduleDigitAutoCommit(next);
    } else {
      clearDigitTimer();
    }
  }, [clearDigitTimer, scheduleDigitAutoCommit]);

  const handleEnterRemote = useCallback(() => {
    if (!digitBufferRef.current) return;
    commitSlideNumber(digitBufferRef.current);
  }, [commitSlideNumber]);

  const handlePlayRemote = useCallback(() => {
    clearRemoteState();
    setIsDesktopAutoPlay(true);
  }, [clearRemoteState]);

  const handlePauseRemote = useCallback(() => {
    clearRemoteState();
    setIsDesktopAutoPlay(false);
  }, [clearRemoteState]);

  const goNextSlide = useCallback(() => {
    clearRemoteState();
    if (isDesktop) {
      setIsDesktopAutoPlay(false);
    }
    setDirection(1);
    setSlideIndex((prev) => (prev + 1) % TOTAL_SLIDES);
  }, [clearRemoteState, isDesktop]);

  const goPrevSlide = useCallback(() => {
    clearRemoteState();
    if (isDesktop) {
      setIsDesktopAutoPlay(false);
    }
    setDirection(-1);
    setSlideIndex((prev) => (prev - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
  }, [clearRemoteState, isDesktop]);

  // Pause slideshow cleanly when user prefers reduced motion or switches browser tabs
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = () => setPrefersReducedMotion(motionQuery.matches);
    const handleVisibilityChange = () => setIsTabHidden(document.hidden);

    handleMotionChange();
    handleVisibilityChange();
    motionQuery.addEventListener('change', handleMotionChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Continuous automatic slideshow loop when active for current device/mode
  useEffect(() => {
    if (!isAutoPlayActive) return;

    const intervalId = window.setInterval(() => {
      setDirection(1);
      setSlideIndex((prev) => (prev + 1) % TOTAL_SLIDES);
    }, AUTO_ADVANCE_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [isAutoPlayActive]);

  // Clear pending timers when leaving desktop layout or unmounting
  useEffect(() => {
    if (!isDesktop) {
      clearRemoteState();
    }
    return () => {
      clearDigitTimer();
      clearErrorTimer();
    };
  }, [isDesktop, clearRemoteState, clearDigitTimer, clearErrorTimer]);

  // Keyboard navigation: Left/Right arrows + Smart TV Remote keys on Desktop/Laptop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not intercept keys when a modal dialog (Menu, Lightbox, or Highlight Card) is open
      if (document.querySelector('[role="dialog"]')) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNextSlide();
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrevSlide();
        return;
      }

      if (!isDesktop) return;

      if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigitInput(e.key);
        return;
      }

      if (e.key === 'Backspace' && digitBufferRef.current.length > 0) {
        e.preventDefault();
        handleBackspaceRemote();
        return;
      }

      if (e.key === 'Escape') {
        if (digitBufferRef.current.length > 0 || remoteErrorRef.current !== null) {
          e.preventDefault();
          clearRemoteState();
        }
        return;
      }

      if (e.key === 'Enter' && digitBufferRef.current.length > 0) {
        const focusedInteractiveOtherThanRemote =
          target &&
          (target.tagName === 'A' || target.tagName === 'BUTTON') &&
          !remoteContainerRef.current?.contains(target);

        if (!focusedInteractiveOtherThanRemote) {
          e.preventDefault();
          handleEnterRemote();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isDesktop,
    goNextSlide,
    goPrevSlide,
    handleDigitInput,
    handleBackspaceRemote,
    handleEnterRemote,
    clearRemoteState,
  ]);

  const finishSwipe = useCallback(
    (start: { x: number; y: number } | null, endX: number, endY: number) => {
      if (!start) return;
      const now = Date.now();
      if (now - lastSwipeAtRef.current < 160) return;
      const deltaX = endX - start.x;
      const deltaY = endY - start.y;
      if (Math.abs(deltaX) > 36 && Math.abs(deltaX) > Math.abs(deltaY) * 1.1) {
        lastSwipeAtRef.current = now;
        if (deltaX < 0) {
          goNextSlide();
        } else {
          goPrevSlide();
        }
      }
    },
    [goNextSlide, goPrevSlide]
  );

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return;
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    finishSwipe(start, e.clientX, e.clientY);
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (e.changedTouches.length !== 1) return;
    const touch = e.changedTouches[0];
    const start = touchStartRef.current;
    touchStartRef.current = null;
    finishSwipe(start, touch.clientX, touch.clientY);
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
  };

  const handleRemoteButtonClick = (
    e: MouseEvent<HTMLButtonElement>,
    action: () => void
  ) => {
    if (e.detail > 0) {
      e.currentTarget.blur();
    }
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function'
    ) {
      try {
        navigator.vibrate(12);
      } catch {
        // Safely ignore vibration restrictions on unsupported browsers/contexts
      }
    }
    action();
  };

  const currentSlideHuman = String(slideIndex + 1).padStart(2, '0');

  return (
    <section className="tv-stage-section mx-auto flex w-full max-w-[96%] flex-1 flex-col justify-between overflow-x-clip px-3 py-3 font-kalam sm:max-w-[94%] sm:px-5 sm:py-4 md:py-4 lg:max-w-[90%] lg:px-6 xl:max-w-[min(88%,1520px)]">
      {/* Compact Outer Header Bar */}
      <div className="tv-utility-bar mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 sm:mb-2.5 sm:gap-3">
        <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
          08 · Portfolio Presentation
        </p>

        <SmartTooltip text="Download Portfolio PPTX" suppressed={isPptxPanelOpen}>
          {(tooltipProps) => (
            <button
              {...tooltipProps}
              type="button"
              onPointerEnter={prefetchPortfolioPptxDownloadPanel}
              onFocus={prefetchPortfolioPptxDownloadPanel}
              onClick={() => {
                setHasOpenedPptxPanel(true);
                setIsPptxPanelOpen((open) => !open);
              }}
              aria-expanded={isPptxPanelOpen}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#C8FF00]/65 bg-[#081C1D]/85 px-3.5 py-1.5 font-kalam text-sm font-bold text-[#C8FF00] shadow-[0_6px_18px_-8px_rgba(200,255,0,0.4)] backdrop-blur-md transition-all duration-150 hover:border-[#C8FF00] hover:bg-[#C8FF00] hover:text-[#081C1D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Download</span>
            </button>
          )}
        </SmartTooltip>
      </div>

      {/* Floating Portfolio PPTX Studio Modal (Strictly opened from Portfolio section) */}
      {hasOpenedPptxPanel && (
        <Suspense fallback={null}>
          <LazyPortfolioPptxDownloadPanel
            isOpen={isPptxPanelOpen}
            onClose={handleClosePptxPanel}
          />
        </Suspense>
      )}

      {/* Physical 55-Inch Liquid Glass Smart TV Display Stage (+ Compact SL TV Remote Beside the Right Side on Desktop/Laptop) */}
      <div
        className={`relative mx-auto my-auto flex w-full flex-col items-center ${
          isDesktop
            ? 'lg:flex-row lg:items-center lg:justify-center lg:gap-5 xl:gap-7'
            : 'max-w-full'
        }`}
      >
        {/* TV Column (Ambient Glow + TV Chassis/Stand + Hint) */}
        <div
          className={`relative flex w-full flex-col items-center ${
            isDesktop ? 'min-w-0 flex-1' : ''
          }`}
        >
          {/* Ambient Wall Backlight Glow Behind TV */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-4 bottom-12 -z-10 rounded-[48px] bg-[radial-gradient(ellipse_at_center,rgba(236,65,134,0.12)_0%,rgba(200,255,0,0.08)_46%,transparent_72%)] blur-2xl sm:-inset-x-6"
          />

          {/* TV Row */}
          <div className="flex w-full items-center justify-center gap-2 sm:gap-3.5 md:gap-4">

          {/* Realistic Liquid Glass Television Chassis + Slim Deep-Teal Bezels + Stand */}
          <div className="tv-stage-chassis flex min-w-0 flex-col items-center">
            {/* Outer Precision Metallic Rim & Slim Bezel */}
            <div className="tv-chassis-metal relative w-full overflow-hidden rounded-[14px] bg-gradient-to-b from-[#EC4186]/22 via-[#081C1D] to-[#081C1D] p-[2px] shadow-[0_32px_70px_-16px_rgba(8,28,29,0.68),0_0_0_1px_rgba(255,255,255,0.35)]">
              <div className="tv-chassis-metal relative z-10 overflow-hidden rounded-[12px] bg-[#081C1D] p-[5px] sm:p-[8px] md:p-[9px]">
                {/* OLED Display Panel — Strict 16:9 Inner Stage Scaled via object-fit:contain Math */}
                <div
                  ref={screenRef}
                  onPointerDown={handlePointerDown}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerCancel}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  onTouchCancel={handleTouchCancel}
                  className="tv-screen-canvas relative z-10 flex touch-pan-y select-none flex-col rounded-[6px] bg-gradient-to-br from-[#081C1D] via-[#081C1D] to-[#EC4186]/15 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)]"
                >
                  {/* Realistic Anti-Reflective Screen Glass Sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(122deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.04)_26%,transparent_50%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
                  />

                  {/* Fixed TV Channel Watermark Overlay (Upper-Right Inside TV Screen) */}
                  <picture className="contents">
                    <source srcSet="/assets/portal-logo.webp" type="image/webp" />
                    <img
                      data-portfolio-watermark="true"
                      src={PORTFOLIO_SLIDE_WATERMARK_PNG}
                      alt=""
                      aria-hidden="true"
                      width={48}
                      height={48}
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                      className="pointer-events-none absolute top-2.5 right-2.5 z-20 h-6 w-6 select-none object-contain opacity-55 sm:top-4 sm:right-5 sm:h-10 sm:w-10 md:top-5 md:right-6 md:h-12 md:w-12"
                    />
                  </picture>

                  {/* Scaled 960x540 Canonical TV Broadcast Stage (Zero Clipping / Zero Scroll) */}
                  <div
                    ref={stageHostRef}
                    className="tv-slide-stage z-10 flex flex-col px-11 py-8 font-kalam"
                  >
                    <AnimatePresence initial={false} mode="wait" custom={direction}>
                      <motion.article
                        key={slideIndex}
                        data-portfolio-slide-index={slideIndex}
                        custom={direction}
                        variants={SLIDE_MOTION_VARIANTS}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                          duration: 0.28,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="flex h-full w-full flex-col justify-between font-kalam"
                      >
                        {renderSlideContent(getWebsitePortfolioSlides().slides[slideIndex])}
                      </motion.article>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Slim Bottom Bezel Chin + Hardware Power LED + Sharp Metallic SL TV Logo & Standby LED */}
                <div className="tv-chassis-metal relative z-10 flex h-[16px] items-center justify-center overflow-hidden bg-gradient-to-b from-[#081C1D] to-[#081C1D] sm:h-[19px] md:h-[22px]">
                  <span
                    aria-hidden="true"
                    className={`relative z-10 h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                      isAutoPlayActive
                        ? 'bg-[#C8FF00] shadow-[0_0_8px_rgba(200,255,0,0.9)]'
                        : 'bg-[#C8FF00]/45 shadow-[0_0_5px_rgba(200,255,0,0.45)]'
                    }`}
                  />
                  <div className="pointer-events-none absolute right-2 z-10 flex items-center gap-1.5 sm:right-3 sm:gap-2">
                    <span
                      aria-live="polite"
                      aria-label={`TV Channel ${currentSlideHuman}`}
                      className="tv-bezel-led-readout inline-flex items-center rounded-[3px] px-1.5 py-[1px] text-[9.5px] font-bold sm:px-2 sm:py-[1.5px] sm:text-[11.5px] md:px-2 md:py-[2px] md:text-[13px]"
                    >
                      {digitBuffer
                        ? `CH ${digitBuffer}_`
                        : `CH ${currentSlideHuman}`}
                    </span>
                    <SlTvEmblemLogo className="tv-brand-sl-logo h-[12px] w-auto sm:h-[15px] md:h-[17px]" />
                    <span
                      aria-hidden="true"
                      className="tv-standby-led h-1 w-1 rounded-full bg-[#EC4186] shadow-[0_0_8px_rgba(236,65,134,0.9)] sm:h-1.5 sm:w-1.5"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Physical Pedestal Neck & Brushed-Metal Stand Base with Gentle Floating/Breathing Rhythm */}
            <div
              aria-hidden="true"
              className="relative flex w-full flex-col items-center"
            >
              <div className="tv-stand-breathe flex w-full flex-col items-center">
                {/* Neck */}
                <div className="tv-stand-neck h-4 w-16 border-x border-white/25 bg-gradient-to-r from-[#081C1D] via-[#EC4186]/18 to-[#081C1D] shadow-[inset_0_4px_10px_rgba(8,28,29,0.52)] sm:h-6 sm:w-24 md:h-7 md:w-28" />
                {/* Flat Sculpted Pedestal Base */}
                <div className="tv-stand-base relative z-10 h-2 w-[44%] min-w-[140px] max-w-[360px] rounded-t-[5px] rounded-b-[2px] border-t border-white/45 bg-gradient-to-b from-[#EC4186]/22 via-[#081C1D] to-[#081C1D] shadow-[0_14px_24px_-4px_rgba(8,28,29,0.58)] sm:h-2.5 sm:min-w-[180px] md:h-3" />
              </div>
              {/* Realistic Tabletop Contact Shadow */}
              <div className="tv-stand-shadow tv-stand-shadow-breathe -mt-1 h-2.5 w-[64%] max-w-[520px] rounded-full bg-[#081C1D]/65 blur-md sm:h-3.5" />
            </div>
          </div>

          </div>

          {/* Tablet (Portrait & Landscape): Existing Keyboard/Swipe Hint, No Remote */}
          {isTablet && (
            <p className="mt-2.5 text-center font-kalam text-sm text-[#FFFFFF]/82">
              Swipe to Navigate
            </p>
          )}

          {/* Desktop / Laptop: Subtle Hint Centered Below TV Stand */}
          {isDesktop && (
            <p className="mt-1.5 text-center font-kalam text-sm text-[#FFFFFF]/82">
              Keys 0–9: Jump to Slide
            </p>
          )}
        </div>

        {/* Desktop / Laptop: Compact Anodized SL TV Wand Remote Aligned Beside the Right Side of TV */}
        {isDesktop && (
          <div
            ref={remoteContainerRef}
            aria-label="SL TV Remote Control"
            className="tv-remote-desktop tv-remote-wand w-[164px] shrink-0 select-none xl:w-[172px]"
          >
            {/* Upper Obsidian Glass Panel + SL TV OLED Display */}
            <div className="tv-remote-glass flex h-[118px] w-full flex-col justify-between rounded-t-[14px] px-2.5 pt-2 pb-1">
              <div className="tv-remote-glass-oled flex flex-1 flex-col justify-between overflow-hidden rounded-[6px] px-2 py-1">
                {/* Top-Right Green Battery Indicator */}
                <div className="flex items-center justify-end">
                  <RemoteBatteryIcon className="h-[7px] w-[14px]" />
                </div>

                {/* Center Channel Readout + Sub-label + Status Pill */}
                <div className="my-auto flex flex-col items-center text-center">
                  <output
                    aria-live="polite"
                    className={`block text-[20px] leading-none font-light tracking-[-0.02em] tabular-nums ${
                      remoteError
                        ? 'text-[13px] font-medium text-[#EC4186]'
                        : digitBuffer
                          ? 'text-[#C8FF00]'
                          : 'text-[#FFFFFF]'
                    }`}
                  >
                    {remoteError ??
                      (digitBuffer
                        ? `CH ${digitBuffer}_`
                        : `CH ${currentSlideHuman}`)}
                  </output>
                  <span className="mt-0.5 block text-[9px] font-normal tracking-wide text-[#FFFFFF]/82 tabular-nums">
                    {remoteError
                      ? 'Valid range 01–13'
                      : digitBuffer
                        ? 'Entering slide'
                        : `Slide ${currentSlideHuman} of ${TOTAL_SLIDES}`}
                  </span>

                  <button
                    type="button"
                    onClick={(e) =>
                      handleRemoteButtonClick(
                        e,
                        isDesktopAutoPlay
                          ? handlePauseRemote
                          : handlePlayRemote
                      )
                    }
                    aria-pressed={isDesktopAutoPlay}
                    aria-label={
                      isDesktopAutoPlay
                        ? 'AUTO PLAY active — pause automatic slideshow playback'
                        : 'PAUSED — resume automatic slideshow playback'
                    }
                    className="mt-1 inline-flex h-[16px] items-center justify-center rounded-full border border-[#EC4186]/50 bg-[#081C1D]/85 px-2.5 text-[8px] font-medium tracking-[0.06em] text-white uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-150 hover:scale-[0.97] hover:border-[#EC4186] hover:text-white active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
                  >
                    {isDesktopAutoPlay ? 'AUTO PLAY' : 'PAUSED'}
                  </button>
                </div>
              </div>

              {/* SL TV Metallic Emblem on Lower Gloss Bezel */}
              <div className="flex items-center justify-center pt-1">
                <SlTvEmblemLogo className="tv-brand-sl-logo h-[22px] w-auto" />
              </div>
            </div>

            {/* Crisp Physical Seam Between Glass Display and Liquid Glass Metal */}
            <div aria-hidden="true" className="tv-remote-seam w-full" />

            {/* Lower Liquid Glass Metal Plate with Required Tactile Controls */}
            <div className="tv-remote-metal rounded-b-[14px] px-3 pt-2.5 pb-2.5">
              <div className="relative z-10 flex flex-col">
                {/* 0–9 Numeric Keypad + CLEAR + ENTER */}
                <div className="grid grid-cols-3 gap-[5px]">
                  {REMOTE_KEYPAD_ROWS.flat().map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      onClick={(e) =>
                        handleRemoteButtonClick(e, () =>
                          handleDigitInput(digit)
                        )
                      }
                      aria-label={`Slide digit ${digit}`}
                      className="tv-remote-key inline-flex h-[24px] items-center justify-center rounded-[4px] text-[11.5px] font-medium text-white tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
                    >
                      {digit}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={(e) =>
                      handleRemoteButtonClick(e, clearRemoteState)
                    }
                    aria-label="Clear entered slide number"
                    className="tv-remote-key inline-flex h-[24px] items-center justify-center rounded-[4px] text-[8px] font-semibold tracking-wider text-[#EC4186] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
                  >
                    CLEAR
                  </button>

                  <button
                    type="button"
                    onClick={(e) =>
                      handleRemoteButtonClick(e, () => handleDigitInput('0'))
                    }
                    aria-label="Slide digit 0"
                    className="tv-remote-key inline-flex h-[24px] items-center justify-center rounded-[4px] text-[11.5px] font-medium text-white tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
                  >
                    0
                  </button>

                  <button
                    type="button"
                    onClick={(e) =>
                      handleRemoteButtonClick(e, handleEnterRemote)
                    }
                    aria-label="Enter to confirm slide selection"
                    className="tv-remote-key inline-flex h-[24px] items-center justify-center rounded-[4px] text-[8px] font-semibold tracking-wider text-[#C8FF00] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
                  >
                    ENTER
                  </button>
                </div>

                {/* Playback & Slide Navigation Buttons */}
                <div className="mt-2 grid grid-cols-2 gap-[5px] border-t border-white/25 pt-2">
                  <button
                    type="button"
                    onClick={(e) =>
                      handleRemoteButtonClick(e, handlePlayRemote)
                    }
                    aria-pressed={isDesktopAutoPlay}
                    aria-label="PLAY — Play automatic slideshow"
                    className={`tv-remote-key inline-flex h-[24px] items-center justify-center gap-1 rounded-[4px] text-[8.5px] font-semibold tracking-wider cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186] ${
                      isDesktopAutoPlay
                        ? 'border-[#C8FF00]/85 bg-[#C8FF00]/12 text-[#C8FF00]'
                        : 'text-white/95'
                    }`}
                  >
                    <RemotePlaySolidIcon className="h-2.5 w-2.5" />
                    <span>PLAY</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) =>
                      handleRemoteButtonClick(e, handlePauseRemote)
                    }
                    aria-pressed={!isDesktopAutoPlay}
                    aria-label="PAUSE — Pause automatic slideshow"
                    className={`tv-remote-key inline-flex h-[24px] items-center justify-center gap-1 rounded-[4px] text-[8.5px] font-semibold tracking-wider cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186] ${
                      !isDesktopAutoPlay
                        ? 'border-[#EC4186]/85 bg-[#EC4186]/20 text-[#C8FF00]'
                        : 'text-white/95'
                    }`}
                  >
                    <RemotePauseSolidIcon className="h-2.5 w-2.5" />
                    <span>PAUSE</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleRemoteButtonClick(e, goPrevSlide)}
                    aria-label="PREV — Previous slide"
                    className="tv-remote-key inline-flex h-[24px] items-center justify-center gap-1 rounded-[4px] text-[8.5px] font-semibold tracking-wider text-white cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
                  >
                    <RemotePrevIcon className="h-2.5 w-2.5" />
                    <span>PREV</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleRemoteButtonClick(e, goNextSlide)}
                    aria-label="NEXT — Next slide"
                    className="tv-remote-key inline-flex h-[24px] items-center justify-center gap-1 rounded-[4px] text-[8.5px] font-semibold tracking-wider text-white cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
                  >
                    <span>NEXT</span>
                    <RemoteNextIcon className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function SlideHeading({ children }: { children: string }) {
  return (
    <header className="shrink-0 border-b border-white/25 pb-3 pr-14">
      <h1
        data-slide-field="heading"
        className="font-road-rage text-[2.25rem] leading-tight font-normal tracking-wide text-[#FF3B30]"
      >
        {children}
      </h1>
    </header>
  );
}

function renderSlideContent(slide: WebsitePortfolioSlideData) {
  switch (slide.kind) {
    case 'cover':
      return (
        <div className="flex h-full flex-col justify-center px-2">
          <p
            data-slide-field="eyebrow"
            className="pr-14 font-kalam text-[1.05rem] font-bold tracking-[0.16em] text-[#C8FF00] uppercase"
          >
            {slide.eyebrow}
          </p>
          <h1
            data-slide-field="heading"
            className="mt-3 font-road-rage text-[4.35rem] leading-[1.05] font-normal tracking-wide text-[#FF3B30]"
          >
            {slide.heading}
          </h1>
          <div className="my-6 h-px w-full bg-white/25" />
          <p
            data-slide-field="name"
            className="font-kalam text-[2.25rem] leading-tight font-bold text-[#FFFFFF]"
          >
            {slide.name}
          </p>
          <p
            data-slide-field="college"
            className="mt-2 font-kalam text-[1.35rem] text-[#FFFFFF]/88"
          >
            {slide.college}
          </p>
          <p
            data-slide-field="meta"
            className="mt-5 font-kalam text-[1.05rem] font-bold tracking-wide text-[#C8FF00]"
          >
            {slide.meta}
          </p>
        </div>
      );

    case 'about':
      return (
        <div className="flex h-full flex-col">
          <SlideHeading>{slide.heading}</SlideHeading>
          <div className="mt-6 grid flex-1 grid-cols-12 items-center gap-8 py-2">
            <div className="col-span-7 space-y-6 font-kalam text-[1.32rem] leading-[1.65] text-[#FFFFFF]">
              {slide.paragraphs.map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  data-slide-field="paragraph"
                  className={pIdx > 0 ? 'text-[#FFFFFF]/88' : undefined}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="col-span-5 flex h-full flex-col justify-center border-l border-white/25 pl-8">
              <h2
                data-slide-field="detailsHeading"
                className="font-kalam text-[1.15rem] font-bold tracking-[0.12em] text-[#C8FF00] uppercase"
              >
                {slide.detailsHeading}
              </h2>
              <dl className="mt-4 space-y-4 font-kalam text-[1.08rem]">
                {slide.details.map((detail) => (
                  <div key={detail.label}>
                    <dt
                      data-slide-field="detailLabel"
                      className="text-sm text-[#FFFFFF]/88"
                    >
                      {detail.label}
                    </dt>
                    <dd
                      data-slide-field="detailValue"
                      className={`font-bold ${detail.highlight ? 'text-[#C8FF00]' : 'text-[#FFFFFF]'}`}
                    >
                      {detail.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      );

    case 'objective':
      return (
        <div className="flex h-full flex-col">
          <SlideHeading>{slide.heading}</SlideHeading>
          <div className="my-auto space-y-7 py-4 font-kalam">
            <p
              data-slide-field="primaryText"
              className="text-[1.85rem] leading-[1.52] text-[#FFFFFF]"
            >
              {slide.primaryText}
            </p>
            <div className="h-px w-full bg-white/25" />
            <p
              data-slide-field="secondaryText"
              className="text-[1.35rem] leading-[1.6] text-[#FFFFFF]/88"
            >
              {slide.secondaryText}
            </p>
          </div>
        </div>
      );

    case 'education':
      return (
        <div className="flex h-full flex-col">
          <SlideHeading>{slide.heading}</SlideHeading>
          <div className="mt-6 grid flex-1 grid-cols-2 items-stretch gap-8 py-2">
            <div className="flex flex-col justify-between">
              <h2
                data-slide-field="ugHeading"
                className="font-kalam text-[1.45rem] font-bold text-[#C8FF00]"
              >
                {slide.ugHeading}
              </h2>
              <dl className="mt-4 flex flex-1 flex-col justify-evenly font-kalam text-[1.15rem]">
                {slide.ugItems.map((item) => (
                  <div key={item.label}>
                    <dt
                      data-slide-field="ugLabel"
                      className="text-[0.95rem] text-[#FFFFFF]/88"
                    >
                      {item.label}
                    </dt>
                    <dd
                      data-slide-field="ugValue"
                      className={`font-bold ${item.highlight ? 'text-[#C8FF00]' : 'text-[#FFFFFF]'}`}
                    >
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-col justify-between border-l border-white/25 pl-8">
              <h2
                data-slide-field="schoolHeading"
                className="font-kalam text-[1.45rem] font-bold text-[#C8FF00]"
              >
                {slide.schoolHeading}
              </h2>
              <ul className="mt-4 flex flex-1 flex-col justify-evenly font-kalam text-[1.15rem]">
                {slide.schoolItems.map((item, idx) => (
                  <li
                    key={item.label}
                    className={`flex items-start gap-2.5 ${idx > 0 ? 'border-t border-white/20 pt-6' : ''}`}
                  >
                    <span aria-hidden="true" className="text-[#EC4186]">
                      •
                    </span>
                    <div>
                      <p className="font-bold text-[#FFFFFF]">
                        <span data-slide-field="schoolLabel">{item.label}</span>{' '}
                        <span
                          data-slide-field="schoolScore"
                          className="text-[#C8FF00] tabular-nums"
                        >
                          {item.score}
                        </span>
                      </p>
                      <p
                        data-slide-field="schoolName"
                        className="mt-1.5 text-[1.02rem] leading-relaxed text-[#FFFFFF]/88"
                      >
                        {item.school}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );

    case 'technical-skills':
      return (
        <div className="flex h-full flex-col">
          <SlideHeading>{slide.heading}</SlideHeading>
          <div className="mt-6 grid flex-1 grid-cols-2 grid-rows-2 items-stretch gap-x-10 gap-y-6 py-2">
            {slide.groups.map((group, idx) => {
              const isTopRow = idx < 2;
              const isCompactList = idx === 1;
              const isWideKnowledge = idx === 3;
              return (
                <div
                  key={group.heading}
                  className={`flex flex-col justify-center ${
                    isTopRow ? 'border-b border-white/20 pb-4' : ''
                  }`}
                >
                  <h2
                    data-slide-field="groupHeading"
                    className="font-kalam text-[1.4rem] font-bold text-[#C8FF00]"
                  >
                    {group.heading}
                  </h2>
                  <ul
                    data-slide-field="groupList"
                    className={`mt-2.5 ${
                      isCompactList
                        ? 'space-y-1.5 text-[1.18rem]'
                        : isWideKnowledge
                          ? 'space-y-2 text-[1.15rem] leading-snug'
                          : 'space-y-2 text-[1.18rem]'
                    } font-kalam text-[#FFFFFF]`}
                  >
                    {group.items.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      );

    case 'soft-skills':
      return (
        <div className="flex h-full flex-col">
          <SlideHeading>{slide.heading}</SlideHeading>
          <div className="mt-6 grid flex-1 grid-cols-2 grid-rows-4 gap-x-10 gap-y-4 py-2">
            {slide.skills.map((skill) => (
              <div
                key={skill}
                className="flex items-center gap-3 border-b border-white/20 py-2 font-kalam text-[1.32rem] text-[#FFFFFF]"
              >
                <span aria-hidden="true" className="text-[#EC4186]">
                  •
                </span>
                <span data-slide-field="softSkillItem">{skill}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'interests':
      return (
        <div className="flex h-full flex-col">
          <SlideHeading>{slide.heading}</SlideHeading>
          <div className="mt-6 grid flex-1 grid-cols-2 grid-rows-4 gap-x-10 gap-y-4 py-2">
            {slide.areas.map((area) => (
              <div
                key={area.number}
                className="flex items-center gap-3.5 border-b border-white/20 py-2 font-kalam text-[1.32rem]"
              >
                <span
                  data-slide-field="areaNum"
                  className="font-bold text-[#C8FF00] tabular-nums"
                >
                  {area.number}
                </span>
                <span data-slide-field="areaLabel" className="text-[#FFFFFF]">
                  {area.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'academic':
      return (
        <div className="flex h-full flex-col justify-between">
          <SlideHeading>{slide.heading}</SlideHeading>

          <ul className="my-auto grid grid-cols-4 gap-x-6 gap-y-8 py-4 font-kalam text-[1.08rem] leading-snug text-[#FFFFFF]">
            {slide.subjects.map((subject) => (
              <li
                key={subject}
                className="flex items-start gap-2.5 border-b border-white/20 pb-4"
              >
                <span aria-hidden="true" className="text-[#EC4186]">
                  •
                </span>
                <span data-slide-field="subjectItem">{subject}</span>
              </li>
            ))}
          </ul>

          <div className="border-t border-white/25 pt-4">
            <h2
              data-slide-field="goalHeading"
              className="font-kalam text-[1rem] font-bold tracking-[0.12em] text-[#C8FF00] uppercase"
            >
              {slide.goalHeading}
            </h2>
            <p
              data-slide-field="goalText"
              className="mt-1.5 font-kalam text-[1.22rem] leading-relaxed text-[#FFFFFF]/88"
            >
              {slide.goalText}
            </p>
          </div>
        </div>
      );

    case 'certs-part1':
      return (
        <div className="flex h-full flex-col">
          <SlideHeading>{slide.heading}</SlideHeading>
          <div className="mt-6 grid flex-1 grid-cols-12 items-stretch gap-8 py-2">
            <div className="col-span-5 flex flex-col justify-evenly">
              <div>
                <h2
                  data-slide-field="nptelHeading"
                  className="font-kalam text-[1.3rem] font-bold text-[#C8FF00]"
                >
                  {slide.nptel.heading}
                </h2>
                <ul
                  data-slide-field="nptelList"
                  className="mt-2.5 font-kalam text-[1.1rem] text-[#FFFFFF]"
                >
                  {slide.nptel.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-white/20 pt-5">
                <h2
                  data-slide-field="ibmHeading"
                  className="font-kalam text-[1.3rem] font-bold text-[#C8FF00]"
                >
                  {slide.ibm.heading}
                </h2>
                <ul
                  data-slide-field="ibmList"
                  className="mt-2.5 space-y-2 font-kalam text-[1.1rem] text-[#FFFFFF]"
                >
                  {slide.ibm.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="col-span-7 flex flex-col justify-center border-l border-white/25 pl-8">
              <h2
                data-slide-field="matlabHeading"
                className="font-kalam text-[1.3rem] font-bold text-[#C8FF00]"
              >
                {slide.matlab.heading}
              </h2>
              <ul
                data-slide-field="matlabList"
                className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 font-kalam text-[0.98rem] leading-snug text-[#FFFFFF]"
              >
                {slide.matlab.items.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );

    case 'certs-part2':
      return (
        <div className="flex h-full flex-col">
          <SlideHeading>{slide.heading}</SlideHeading>
          <div className="mt-5 grid flex-1 grid-cols-3 items-stretch gap-6 divide-x divide-white/25 py-1">
            <div className="flex flex-col justify-between pr-4">
              <h2
                data-slide-field="infosysHeading"
                className="font-kalam text-[1.15rem] font-bold text-[#C8FF00]"
              >
                {slide.infosys.heading}
              </h2>
              <ul
                data-slide-field="infosysList"
                className="mt-3 flex flex-1 flex-col justify-evenly font-kalam text-[0.98rem] leading-snug text-[#FFFFFF]"
              >
                {slide.infosys.items.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between px-4">
              <div className="flex flex-1 flex-col">
                <h2
                  data-slide-field="databasesHeading"
                  className="font-kalam text-[1.15rem] font-bold text-[#C8FF00]"
                >
                  {slide.databases.heading}
                </h2>
                <ul
                  data-slide-field="databasesList"
                  className="mt-3 flex flex-1 flex-col justify-evenly font-kalam text-[0.96rem] leading-snug text-[#FFFFFF]"
                >
                  {slide.databases.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-3 border-t border-white/20 pt-3">
                <h2
                  data-slide-field="cybersecurityHeading"
                  className="font-kalam text-[1.15rem] font-bold text-[#C8FF00]"
                >
                  {slide.cybersecurity.heading}
                </h2>
                <div data-slide-field="cybersecurityList">
                  {slide.cybersecurity.items.map((item) => (
                    <p
                      key={item}
                      className="mt-1.5 font-kalam text-[0.96rem] leading-snug text-[#FFFFFF]/88"
                    >
                      • {item}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between pl-4">
              <h2
                data-slide-field="dataAnalysisHeading"
                className="font-kalam text-[1.15rem] font-bold text-[#C8FF00]"
              >
                {slide.dataAnalysis.heading}
              </h2>
              <ul
                data-slide-field="dataAnalysisList"
                className="mt-3 flex flex-1 flex-col justify-evenly font-kalam text-[0.98rem] leading-snug text-[#FFFFFF]"
              >
                {slide.dataAnalysis.items.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );

    case 'achievements':
      return (
        <div className="flex h-full flex-col">
          <SlideHeading>{slide.heading}</SlideHeading>
          <ul className="mt-5 grid flex-1 grid-cols-2 content-evenly gap-x-10 gap-y-5 font-kalam text-[1.08rem] leading-snug">
            {slide.items.map((item, idx) => {
              const isLast = idx === slide.items.length - 1;
              const isSecondLast = idx === slide.items.length - 2;
              return (
                <li
                  key={item.heading}
                  className={
                    isLast
                      ? undefined
                      : isSecondLast
                        ? 'border-b border-white/20 pb-3.5 lg:border-b-0 lg:pb-0'
                        : 'border-b border-white/20 pb-3.5'
                  }
                >
                  <h2
                    data-slide-field="achHeading"
                    className="font-kalam text-[1.18rem] font-bold text-[#C8FF00]"
                  >
                    • {item.heading}
                  </h2>
                  <p
                    data-slide-field="achDetail"
                    className="mt-1 text-[#FFFFFF]/88"
                  >
                    {item.detail}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      );

    case 'strengths-hobbies':
      return (
        <div className="flex h-full flex-col">
          <SlideHeading>{slide.heading}</SlideHeading>
          <div className="mt-6 grid flex-1 grid-cols-2 items-stretch gap-8 py-2">
            <div className="flex flex-col justify-between">
              <h2
                data-slide-field="strengthsHeading"
                className="font-kalam text-[1.45rem] font-bold text-[#C8FF00]"
              >
                {slide.strengthsHeading}
              </h2>
              <ul
                data-slide-field="strengthsList"
                className="mt-4 flex flex-1 flex-col justify-evenly font-kalam text-[1.24rem] text-[#FFFFFF]"
              >
                {slide.strengths.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between border-l border-white/25 pl-8">
              <h2
                data-slide-field="hobbiesHeading"
                className="font-kalam text-[1.45rem] font-bold text-[#C8FF00]"
              >
                {slide.hobbiesHeading}
              </h2>
              <ul
                data-slide-field="hobbiesList"
                className="mt-4 flex flex-1 flex-col justify-evenly font-kalam text-[1.24rem] text-[#FFFFFF]"
              >
                {slide.hobbies.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );

    case 'closing':
    default:
      return (
        <div className="flex h-full flex-col justify-center px-2">
          <div className="grid grid-cols-12 items-center gap-8">
            <div className="col-span-7">
              <h1
                data-slide-field="heading"
                className="font-road-rage text-[4.35rem] leading-[1.05] font-normal tracking-wide text-[#FF3B30]"
              >
                {slide.heading}
              </h1>
              <div className="my-5 h-px w-full bg-white/25" />
              <p
                data-slide-field="name"
                className="font-kalam text-[2rem] font-bold text-[#FFFFFF]"
              >
                {slide.name}
              </p>
              <p
                data-slide-field="degreeLine"
                className="mt-2 font-kalam text-[1.12rem] text-[#FFFFFF]/88"
              >
                {slide.degreeLine}
              </p>
            </div>

            <div className="col-span-5 border-l border-white/25 pl-8">
              <h2
                data-slide-field="contactHeading"
                className="font-kalam text-[1.18rem] font-bold tracking-[0.14em] text-[#C8FF00] uppercase"
              >
                {slide.contactHeading}
              </h2>
              <dl className="mt-3 space-y-3 font-kalam text-[1.02rem]">
                <div>
                  <dt
                    data-slide-field="emailLabel"
                    className="text-sm text-[#FFFFFF]/88"
                  >
                    {slide.emailLabel}
                  </dt>
                  <dd className="mt-0.5">
                    <span
                      data-slide-field="emailValue"
                      className="break-all font-bold text-[#FFFFFF]"
                    >
                      {slide.emailValue}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt
                    data-slide-field="mobileLabel"
                    className="text-sm text-[#FFFFFF]/88"
                  >
                    {slide.mobileLabel}
                  </dt>
                  <dd className="mt-0.5 tabular-nums">
                    <span
                      data-slide-field="mobileValue"
                      className="font-bold text-[#FFFFFF]"
                    >
                      {slide.mobileValue}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt
                    data-slide-field="locationLabel"
                    className="text-sm text-[#FFFFFF]/88"
                  >
                    {slide.locationLabel}
                  </dt>
                  <dd
                    data-slide-field="locationValue"
                    className="mt-0.5 font-bold text-[#FFFFFF]"
                  >
                    {slide.locationValue}
                  </dd>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-white/20 pt-2.5">
                  <div>
                    <dt
                      data-slide-field="githubLabel"
                      className="text-xs text-[#FFFFFF]/80"
                    >
                      {slide.githubLabel}
                    </dt>
                    <dd className="mt-0.5">
                      <span
                        data-slide-field="githubValue"
                        className="font-bold text-[#FFFFFF]"
                      >
                        {slide.githubValue}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt
                      data-slide-field="linkedinLabel"
                      className="text-xs text-[#FFFFFF]/80"
                    >
                      {slide.linkedinLabel}
                    </dt>
                    <dd className="mt-0.5">
                      <span
                        data-slide-field="linkedinValue"
                        className="font-bold text-[#FFFFFF]"
                      >
                        {slide.linkedinValue}
                      </span>
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>
        </div>
      );
  }
}

function RemoteBatteryIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 22 11"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="17"
        height="9"
        rx="1.6"
        stroke="#C8FF00"
        strokeWidth="1.2"
      />
      <rect x="2.8" y="2.8" width="11.5" height="5.4" rx="0.6" fill="#EC4186" />
      <rect x="19" y="3.5" width="2" height="4" rx="0.7" fill="#C8FF00" />
    </svg>
  );
}

function RemotePrevIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M11.5 6.5 5.5 12l6 5.5v-11ZM18.5 6.5 12.5 12l6 5.5v-11Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RemoteNextIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5.5 6.5 11.5 12l-6 5.5v-11ZM12.5 6.5 18.5 12l-6 5.5v-11Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RemotePlaySolidIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M7.5 5.5 18.5 12l-11 6.5V5.5Z" />
    </svg>
  );
}

function RemotePauseSolidIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="6.5" y="5.5" width="4" height="13" rx="1" />
      <rect x="13.5" y="5.5" width="4" height="13" rx="1" />
    </svg>
  );
}

function SlTvEmblemLogo({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const chromeGradId = `sl-chrome-${uid}`;
  const bevelGradId = `sl-bevel-${uid}`;

  return (
    <svg
      viewBox="0 0 92 78"
      fill="none"
      role="img"
      aria-label="SL TV"
      shapeRendering="geometricPrecision"
      className={className}
    >
      <defs>
        <linearGradient id={chromeGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="28%" stopColor="#E6EDF4" />
          <stop offset="52%" stopColor="#94A3B8" />
          <stop offset="72%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id={bevelGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#D8E2EC" />
          <stop offset="100%" stopColor="#8292A3" />
        </linearGradient>
      </defs>

      {/* Twin Antennas + Top Antenna Mount Bridge */}
      <path
        d="M39.5 18 30.5 4.5M52.5 18 61.5 4.5"
        stroke={`url(#${chromeGradId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="30.5" cy="4.5" r="1.7" fill="#FFFFFF" />
      <circle cx="61.5" cy="4.5" r="1.7" fill="#FFFFFF" />
      <path
        d="M28 19.5c3-2.4 7-3 18-3s15 .6 18 3"
        stroke={`url(#${bevelGradId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Crisp Curved-Screen Outer Metallic TV Chassis */}
      <rect
        x="8"
        y="19.5"
        width="76"
        height="43"
        rx="5"
        fill="#081C1D"
        fillOpacity="0.88"
        stroke={`url(#${chromeGradId})`}
        strokeWidth="3.6"
      />

      {/* Top Bezel Indicator Dash + Theme Status Dots */}
      <rect
        x="26.5"
        y="22.8"
        width="7.5"
        height="2.1"
        rx="1"
        fill="#C8FF00"
      />
      <circle cx="39" cy="23.85" r="1.25" fill="#F8FAFC" />
      <circle cx="44" cy="23.85" r="1.25" fill="#F8FAFC" />
      <circle cx="49" cy="23.85" r="1.25" fill="#EC4186" />
      <circle cx="54" cy="23.85" r="1.25" fill="#EC4186" />
      <circle cx="59" cy="23.85" r="1.25" fill="#C8FF00" />

      {/* Subtle Curved Inner Bezel Outline */}
      <path
        d="M14 28.5Q46 31.2 78 28.5V56.5Q46 53.8 14 56.5Z"
        stroke={`url(#${bevelGradId})`}
        strokeOpacity="0.72"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* High-Contrast Stylized Metallic "S" */}
      <path
        d="M41.5 34.4c-3.4-1.7-8.7-1.5-10.5 1.8-1.4 2.6 1 4.6 5.2 5.6 4.4 1.1 6.7 2.8 5.6 5.8-1.1 3-6 4.2-11.2 2.4"
        stroke={`url(#${chromeGradId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* High-Contrast Stylized Metallic "L" */}
      <path
        d="M50.5 32.5v18.8c3.6 0 7.7-.5 11-1.3"
        stroke={`url(#${chromeGradId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Sculpted Pedestal Stand */}
      <rect
        x="43.5"
        y="62.5"
        width="5"
        height="7"
        fill={`url(#${bevelGradId})`}
      />
      <path
        d="M27.5 73.8c5.5-3.2 12-4.6 18.5-4.6s13 1.4 18.5 4.6c-11.5-1.2-25.5-1.2-37 0Z"
        fill={`url(#${chromeGradId})`}
        stroke="#FFFFFF"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
