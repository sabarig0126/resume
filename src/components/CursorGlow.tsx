import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface CursorGlowProps {
  disabled?: boolean;
}

type CursorMode = 'default' | 'button' | 'link' | 'card' | 'text' | 'disabled';
type SurfaceContrast = 'dark' | 'light';

// Single unified 3D multi-layer cursor geometry (all layers locked to one exact center)
const CURSOR_RADIUS_PX = 22; // 44px unified assembly containing outer ring, inner glow & core orb

// Crisp, responsive frame-rate-independent smoothing speed (1/s)
const FOLLOW_SPEED = 46;

// Above modals (z-[120]), tooltips (z-[91]), IntroLoader (z-50), and click ripples (z-[9998])
const CURSOR_Z_INDEX = 2147483000;

const EDITABLE_TEXT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';

const DISABLED_SELECTOR =
  'button:disabled, select:disabled, input:disabled, textarea:disabled, [aria-disabled="true"]';

const LINK_SELECTOR = 'a[href]';

const BUTTON_SELECTOR =
  'button:not(:disabled), [role="button"]:not([aria-disabled="true"]), [role="tab"]:not([aria-disabled="true"]), [role="menuitem"]:not([aria-disabled="true"]), [role="option"]:not([aria-disabled="true"]), [role="slider"]:not([aria-disabled="true"]), summary, label[for], select:not(:disabled), input[type="button"]:not(:disabled), input[type="submit"]:not(:disabled), input[type="reset"]:not(:disabled), input[type="checkbox"]:not(:disabled), input[type="radio"]:not(:disabled), input[type="range"]:not(:disabled), [data-cursor-magnetic="true"]';

const CARD_SELECTOR =
  '.glass-interactive, [data-tilt-card="true"], [data-cursor-dim="true"], .cursor-grab, .cursor-grabbing, [draggable="true"]';

function formatTranslate(x: number, y: number, offset: number): string {
  return `translate3d(${(x - offset).toFixed(2)}px, ${(y - offset).toFixed(2)}px, 0)`;
}

function detectDesktopPointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function parseRgbAlpha(colorStr: string): [number, number, number, number] | null {
  const match = colorStr.match(
    /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)/i
  );
  if (!match) return null;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = match[4] !== undefined ? Number(match[4]) : 1;
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b) || !Number.isFinite(a)) {
    return null;
  }
  return [r, g, b, a];
}

function detectSurfaceContrast(el: Element | null): SurfaceContrast {
  let curr: Element | null = el;
  let depth = 0;
  while (curr && depth < 10) {
    const bg = window.getComputedStyle(curr).backgroundColor;
    const parsed = parseRgbAlpha(bg);
    if (parsed && parsed[3] >= 0.45) {
      const [r, g, b] = parsed;
      const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      return luminance >= 0.52 ? 'light' : 'dark';
    }
    curr = curr.parentElement;
    depth += 1;
  }
  return 'dark';
}

export function CursorGlow({ disabled = false }: CursorGlowProps) {
  const [hasDesktopPointer, setHasDesktopPointer] = useState<boolean>(detectDesktopPointer);
  const cursorHostRef = useRef<HTMLDivElement | null>(null);
  const disabledRef = useRef(disabled);
  const syncVisualRef = useRef<(() => void) | null>(null);
  disabledRef.current = disabled;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncPointerCapability = () => setHasDesktopPointer(hoverQuery.matches);
    syncPointerCapability();
    hoverQuery.addEventListener('change', syncPointerCapability);
    return () => hoverQuery.removeEventListener('change', syncPointerCapability);
  }, []);

  useEffect(() => {
    if (!hasDesktopPointer) {
      document.documentElement.classList.remove('has-custom-cursor');
      return;
    }

    const hostEl = cursorHostRef.current;
    if (!hostEl) return;

    const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let canUseCustomCursor = hoverQuery.matches;
    let prefersReducedMotion = motionQuery.matches;

    let pointerX = window.innerWidth * 0.5;
    let pointerY = window.innerHeight * 0.5;
    let currX = pointerX;
    let currY = pointerY;

    let isVisible = false;
    let isPressed = false;
    let mode: CursorMode = 'default';
    let surface: SurfaceContrast = 'dark';
    let hasCustomCursorClass = false;
    let pendingTarget: EventTarget | null = null;
    let hasPendingTarget = false;
    let lastInspectedEl: Element | null = null;
    let needsScrollInspect = false;
    let lastScrollInspectTime = 0;
    let lastContrastCheckTime = 0;
    let scrollSettleTimer = 0;

    let rafId = 0;
    let lastFrameTime = 0;

    // Cached DOM attribute/style state to avoid unnecessary writes
    let prevOpacity: string | null = null;
    let prevModeAttr: string | null = null;
    let prevSurfaceAttr: string | null = null;
    let prevPressedAttr: string | null = null;
    let prevMotionAttr: string | null = null;
    let prevGlowDimAttr: string | null = null;

    const setHtmlCursorClass = (active: boolean) => {
      if (hasCustomCursorClass === active) return;
      hasCustomCursorClass = active;
      document.documentElement.classList.toggle('has-custom-cursor', active);
    };

    const applyVisualStates = () => {
      const showCursor = canUseCustomCursor && isVisible && !document.hidden;

      const nextOpacity = showCursor
        ? mode === 'text'
          ? '0.32'
          : mode === 'disabled'
            ? '0.58'
            : '1'
        : '0';

      if (prevOpacity !== nextOpacity) {
        prevOpacity = nextOpacity;
        hostEl.style.opacity = nextOpacity;
      }

      if (prevModeAttr !== mode) {
        prevModeAttr = mode;
        hostEl.dataset.cursorState = mode;
      }

      if (prevSurfaceAttr !== surface) {
        prevSurfaceAttr = surface;
        hostEl.dataset.cursorSurface = surface;
      }

      const pressedStr = isPressed ? 'true' : 'false';
      if (prevPressedAttr !== pressedStr) {
        prevPressedAttr = pressedStr;
        hostEl.dataset.cursorPressed = pressedStr;
      }

      const motionStr = prefersReducedMotion ? 'reduce' : 'full';
      if (prevMotionAttr !== motionStr) {
        prevMotionAttr = motionStr;
        hostEl.dataset.cursorMotion = motionStr;
      }

      const glowDimStr = disabledRef.current ? 'true' : 'false';
      if (prevGlowDimAttr !== glowDimStr) {
        prevGlowDimAttr = glowDimStr;
        hostEl.dataset.cursorIntro = glowDimStr;
      }
    };

    syncVisualRef.current = () => {
      applyVisualStates();
    };

    const inspectElement = (el: Element | null, forceContrast = false) => {
      const now = performance.now();
      const changed = el !== lastInspectedEl;
      if (changed) {
        lastInspectedEl = el;
      }

      if (!el) {
        mode = 'default';
        surface = 'dark';
        return;
      }

      if (changed) {
        if (el.closest(EDITABLE_TEXT_SELECTOR)) {
          mode = 'text';
        } else if (el.closest(DISABLED_SELECTOR)) {
          mode = 'disabled';
        } else {
          const linkMatch = el.closest(LINK_SELECTOR);
          const buttonMatch = el.closest(BUTTON_SELECTOR);
          const inlineCursor = el instanceof HTMLElement ? el.style.cursor : '';
          const hasInteractiveInlineCursor =
            inlineCursor === 'pointer' ||
            inlineCursor === 'grab' ||
            inlineCursor === 'grabbing';

          if (linkMatch) {
            mode = 'link';
          } else if (buttonMatch) {
            mode = 'button';
          } else if (
            hasInteractiveInlineCursor ||
            el.closest(CARD_SELECTOR) ||
            el.tagName === 'CANVAS'
          ) {
            mode = 'card';
          } else {
            mode = 'default';
          }
        }
      }

      if (forceContrast || (changed && now - lastContrastCheckTime >= 60)) {
        lastContrastCheckTime = now;
        surface = detectSurfaceContrast(el);
      }
    };

    const snapToTarget = () => {
      currX = pointerX;
      currY = pointerY;
      hostEl.style.transform = formatTranslate(currX, currY, CURSOR_RADIUS_PX);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastFrameTime = 0;
    };

    const tick = (now: number) => {
      rafId = 0;

      if (!canUseCustomCursor || !isVisible || document.hidden) {
        lastFrameTime = 0;
        applyVisualStates();
        return;
      }

      if (needsScrollInspect) {
        needsScrollInspect = false;
        hasPendingTarget = false;
        lastScrollInspectTime = now;
        const under = document.elementFromPoint(pointerX, pointerY);
        pendingTarget = under;
        inspectElement(under, true);
      } else if (hasPendingTarget) {
        hasPendingTarget = false;
        const el = pendingTarget instanceof Element ? pendingTarget : null;
        inspectElement(el, false);
      }

      applyVisualStates();

      if (prefersReducedMotion) {
        snapToTarget();
        lastFrameTime = 0;
        return;
      }

      const rawDt = lastFrameTime ? (now - lastFrameTime) / 1000 : 1 / 60;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      lastFrameTime = now;

      const factor = 1 - Math.exp(-FOLLOW_SPEED * dt);
      const dx = pointerX - currX;
      const dy = pointerY - currY;
      const settled = Math.abs(dx) <= 0.04 && Math.abs(dy) <= 0.04;

      if (settled) {
        currX = pointerX;
        currY = pointerY;
      } else {
        currX += dx * factor;
        currY += dy * factor;
      }

      hostEl.style.transform = formatTranslate(currX, currY, CURSOR_RADIUS_PX);

      if (!settled) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastFrameTime = 0;
      }
    };

    const scheduleTick = () => {
      if (!canUseCustomCursor || !isVisible || document.hidden) return;
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const deactivateForTouch = () => {
      setHtmlCursorClass(false);
      isVisible = false;
      isPressed = false;
      mode = 'default';
      lastInspectedEl = null;
      pendingTarget = null;
      hasPendingTarget = false;
      stopLoop();
      applyVisualStates();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !canUseCustomCursor) {
        if (isVisible || hasCustomCursorClass) {
          deactivateForTouch();
        }
        return;
      }

      pointerX = e.clientX;
      pointerY = e.clientY;
      pendingTarget = e.target;
      hasPendingTarget = true;

      if (!isVisible) {
        isVisible = true;
        snapToTarget();
      }

      setHtmlCursorClass(true);
      scheduleTick();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        deactivateForTouch();
        return;
      }
      if (!canUseCustomCursor) return;

      pointerX = e.clientX;
      pointerY = e.clientY;
      pendingTarget = e.target;
      hasPendingTarget = false;
      if (!isVisible) {
        isVisible = true;
        snapToTarget();
      }
      setHtmlCursorClass(true);
      inspectElement(e.target instanceof Element ? e.target : null, true);

      isPressed = true;
      applyVisualStates();
      scheduleTick();
    };

    const handlePointerRelease = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (isPressed) {
        isPressed = false;
        applyVisualStates();
      }
    };

    const handleMouseLeave = () => {
      setHtmlCursorClass(false);
      isVisible = false;
      isPressed = false;
      lastInspectedEl = null;
      pendingTarget = null;
      hasPendingTarget = false;
      stopLoop();
      applyVisualStates();
    };

    const handlePointerOut = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.relatedTarget === null) {
        handleMouseLeave();
      }
    };

    const handleScroll = () => {
      if (!canUseCustomCursor || !isVisible || document.hidden) return;
      const now = performance.now();
      if (now - lastScrollInspectTime >= 90) {
        needsScrollInspect = true;
        scheduleTick();
      }
      if (scrollSettleTimer) {
        window.clearTimeout(scrollSettleTimer);
      }
      scrollSettleTimer = window.setTimeout(() => {
        scrollSettleTimer = 0;
        if (canUseCustomCursor && isVisible && !document.hidden) {
          needsScrollInspect = true;
          scheduleTick();
        }
      }, 120);
    };

    const handleResize = () => {
      if (!isVisible) return;
      pointerX = Math.min(Math.max(pointerX, 0), window.innerWidth);
      pointerY = Math.min(Math.max(pointerY, 0), window.innerHeight);
      scheduleTick();
    };

    const handleCapabilityChange = () => {
      canUseCustomCursor = hoverQuery.matches;
      prefersReducedMotion = motionQuery.matches;

      if (!canUseCustomCursor) {
        deactivateForTouch();
      } else {
        applyVisualStates();
        if (isVisible) scheduleTick();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setHtmlCursorClass(false);
        stopLoop();
      }
      applyVisualStates();
    };

    const handleOverlayChange = () => {
      if (!canUseCustomCursor || !isVisible || document.hidden) return;
      needsScrollInspect = true;
      scheduleTick();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerRelease, { passive: true });
    window.addEventListener('pointercancel', handlePointerRelease, { passive: true });
    window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('blur', handleMouseLeave);
    window.addEventListener('portfolio:overlay-blur', handleOverlayChange);
    document.addEventListener('pointerout', handlePointerOut, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    hoverQuery.addEventListener('change', handleCapabilityChange);
    motionQuery.addEventListener('change', handleCapabilityChange);

    return () => {
      syncVisualRef.current = null;
      setHtmlCursorClass(false);
      stopLoop();
      if (scrollSettleTimer) {
        window.clearTimeout(scrollSettleTimer);
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerRelease);
      window.removeEventListener('pointercancel', handlePointerRelease);
      window.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('blur', handleMouseLeave);
      window.removeEventListener('portfolio:overlay-blur', handleOverlayChange);
      document.removeEventListener('pointerout', handlePointerOut);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      hoverQuery.removeEventListener('change', handleCapabilityChange);
      motionQuery.removeEventListener('change', handleCapabilityChange);
    };
  }, [hasDesktopPointer]);

  useEffect(() => {
    if (!hasDesktopPointer) return;
    syncVisualRef.current?.();
  }, [disabled, hasDesktopPointer]);

  if (!hasDesktopPointer || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      ref={cursorHostRef}
      data-global-cursor="unified"
      data-cursor-state="default"
      data-cursor-surface="dark"
      data-cursor-pressed="false"
      data-cursor-motion="full"
      data-cursor-intro={disabled ? 'true' : 'false'}
      aria-hidden="true"
      className="futuristic-cursor-host pointer-events-none fixed left-0 top-0 opacity-0 select-none"
      style={{
        zIndex: CURSOR_Z_INDEX,
        width: `${CURSOR_RADIUS_PX * 2}px`,
        height: `${CURSOR_RADIUS_PX * 2}px`,
        transform: 'translate3d(-999px, -999px, 0)',
        willChange: 'transform, opacity',
        backfaceVisibility: 'hidden',
      }}
    >
      <span className="futuristic-cursor-shell">
        <span className="futuristic-cursor-inner-glow" />
        <span className="futuristic-cursor-glass-disc" />
        <span className="futuristic-cursor-energy-outer" />
        <span className="futuristic-cursor-energy-inner" />
        <span className="futuristic-cursor-core-orb" />
      </span>
    </div>,
    document.body
  );
}
