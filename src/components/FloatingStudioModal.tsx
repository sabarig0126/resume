import { type ReactNode, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

interface FloatingStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  heading: string;
  accentHeading?: string;
  subtitle: string;
  icon: ReactNode;
  ariaLabel: string;
  closeLabel: string;
  children: ReactNode;
}

let activeStudioCount = 0;
let savedHtmlOverflow = '';
let savedBodyOverflow = '';

function lockBackgroundWebsite() {
  if (typeof document === 'undefined') return;
  if (activeStudioCount === 0) {
    savedHtmlOverflow = document.documentElement.style.overflow;
    savedBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.documentElement.dataset.studioOpen = 'true';
    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.setAttribute('aria-hidden', 'true');
      rootEl.inert = true;
    }
    window.dispatchEvent(
      new CustomEvent('portfolio:overlay-blur', {
        detail: { id: 'floating-studio-modal', active: true },
      })
    );
  }
  activeStudioCount += 1;
}

function unlockBackgroundWebsite() {
  if (typeof document === 'undefined') return;
  activeStudioCount = Math.max(0, activeStudioCount - 1);
  if (activeStudioCount === 0) {
    document.documentElement.style.overflow = savedHtmlOverflow;
    document.body.style.overflow = savedBodyOverflow;
    delete document.documentElement.dataset.studioOpen;
    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.removeAttribute('aria-hidden');
      rootEl.inert = false;
    }
    window.dispatchEvent(
      new CustomEvent('portfolio:overlay-blur', {
        detail: { id: 'floating-studio-modal', active: false },
      })
    );
  }
}

export function FloatingStudioModal({
  isOpen,
  onClose,
  heading,
  accentHeading,
  subtitle,
  icon,
  ariaLabel,
  closeLabel,
  children,
}: FloatingStudioModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    lockBackgroundWebsite();

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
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

    const preventOutsideWheel = (e: WheelEvent) => {
      if (!dialogRef.current) return;
      if (!dialogRef.current.contains(e.target as Node)) {
        e.preventDefault();
      }
    };

    const preventOutsideTouch = (e: TouchEvent) => {
      if (!dialogRef.current) return;
      if (!dialogRef.current.contains(e.target as Node)) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('wheel', preventOutsideWheel, { passive: false });
    window.addEventListener('touchmove', preventOutsideTouch, { passive: false });

    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('wheel', preventOutsideWheel);
      window.removeEventListener('touchmove', preventOutsideTouch);
      unlockBackgroundWebsite();
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-label={ariaLabel}
          data-studio-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              e.stopPropagation();
            }
          }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#030B0C]/78 p-2.5 backdrop-blur-xl sm:p-5 lg:p-6"
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface-strong relative flex max-h-[94dvh] w-full max-w-[1220px] flex-col overflow-hidden rounded-2xl border border-[#C8FF00]/45 bg-[#061517]/97 text-white shadow-[0_32px_90px_-16px_rgba(0,0,0,0.88),0_0_48px_-18px_rgba(200,255,0,0.28)]"
          >
            {/* Shared Floating Studio Header */}
            <div className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-b border-white/15 bg-[#081C1D]/95 px-4 py-3 sm:px-6 sm:py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#22D3EE]/45 bg-[#0A1736] shadow-[0_0_18px_-6px_rgba(34,211,238,0.55)]">
                  {icon}
                </span>
                <div className="min-w-0">
                  <h2
                    id={titleId}
                    className="truncate font-kalam text-base font-bold leading-tight text-white sm:text-lg"
                  >
                    {heading}
                    {accentHeading ? (
                      <>
                        {' '}
                        · <span className="text-[#C8FF00]">{accentHeading}</span>
                      </>
                    ) : null}
                  </h2>
                  <p className="truncate font-kalam text-[12px] text-white/75 sm:text-[12.5px]">
                    {subtitle}
                  </p>
                </div>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                data-tooltip="Close (Esc)"
                data-tooltip-pos="bottom-end"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/8 text-white/90 transition-colors hover:border-[#EC4186]/80 hover:bg-[#EC4186]/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00]"
              >
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Inner Studio Body */}
            <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y p-3.5 sm:p-5 lg:p-6">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
