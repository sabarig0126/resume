import {
  type ReactElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

export type TooltipPlacement = 'left' | 'right' | 'top' | 'bottom';

export interface SmartTooltipAnchorProps {
  ref: (el: HTMLElement | null) => void;
  'aria-describedby'?: string;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  onPointerDown: () => void;
  onFocus: (e: React.FocusEvent<HTMLElement>) => void;
  onBlur: () => void;
  onTouchStart: () => void;
  onTouchEnd: () => void;
  onTouchCancel: () => void;
}

interface SmartTooltipProps {
  text: string;
  /** When true (e.g. a modal launched by this button is open), hides the tooltip cleanly */
  suppressed?: boolean;
  /** Optional priority hint when multiple sides have identical zero-overlap space */
  preferredOrder?: readonly TooltipPlacement[];
  children: (anchorProps: SmartTooltipAnchorProps) => ReactElement;
}

interface ComputedPosition {
  placement: TooltipPlacement;
  left: number;
  top: number;
  arrowLeft: number;
  arrowTop: number;
  maxWidth: number;
  ready: boolean;
}

interface RectLike {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

const VIEWPORT_PADDING = 12;
const ANCHOR_GAP = 10;
const ARROW_HALF = 4.5;
const ARROW_EDGE_INSET = 12;
const DEFAULT_ORDER: readonly TooltipPlacement[] = ['left', 'top', 'right', 'bottom'];

const OBSTACLE_SELECTOR = [
  'header',
  'footer',
  '.newspaper-desk',
  '.newspaper-sheet-front',
  '.tv-chassis-metal',
  '.tv-remote-wand',
  '.tv-remote-desktop',
  '[data-studio-modal="true"] > div',
  '[data-tooltip-obstacle="true"]',
  'main section > div:first-child > p',
  'button',
  'a',
  'img',
  'video',
].join(', ');

function getOverlapArea(a: RectLike, b: RectLike): number {
  const overlapX = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const overlapY = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return overlapX * overlapY;
}

function clamp(val: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(max, Math.max(min, val));
}

function isRectVisible(rect: DOMRect, el: Element, vw: number, vh: number): boolean {
  if (rect.width < 2 || rect.height < 2) return false;
  if (rect.right <= 0 || rect.bottom <= 0 || rect.left >= vw || rect.top >= vh) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
    return false;
  }
  return true;
}

function collectObstacleRects(anchorEl: HTMLElement, vw: number, vh: number): RectLike[] {
  const nodes = document.querySelectorAll(OBSTACLE_SELECTOR);
  const rects: RectLike[] = [];

  for (const node of nodes) {
    if (
      node === anchorEl ||
      anchorEl.contains(node) ||
      node.contains(anchorEl)
    ) {
      continue;
    }
    if (node.closest('[data-smart-tooltip-root="true"]')) continue;

    const rect = node.getBoundingClientRect();
    if (!isRectVisible(rect, node, vw, vh)) continue;

    rects.push({
      left: rect.left,
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height,
    });
  }

  return rects;
}

/**
 * Floating-UI-style smart positioning engine across all 4 sides (left / right / top / bottom)
 * with viewport boundary clamping, automatic flip/shift, obstacle collision avoidance,
 * and dynamic arrow alignment pointing straight at the trigger button.
 */
function computeSmartPosition(
  anchorEl: HTMLElement,
  tooltipEl: HTMLElement,
  order: readonly TooltipPlacement[]
): ComputedPosition {
  const vv = window.visualViewport;
  const vw = vv ? vv.width : window.innerWidth;
  const vh = vv ? vv.height : window.innerHeight;
  const vpLeft = (vv ? vv.offsetLeft : 0) + VIEWPORT_PADDING;
  const vpTop = (vv ? vv.offsetTop : 0) + VIEWPORT_PADDING;
  const vpRight = (vv ? vv.offsetLeft : 0) + vw - VIEWPORT_PADDING;
  const vpBottom = (vv ? vv.offsetTop : 0) + vh - VIEWPORT_PADDING;
  const maxWidth = Math.max(120, vpRight - vpLeft);

  const tr = anchorEl.getBoundingClientRect();
  const anchorCenterX = tr.left + tr.width / 2;
  const anchorCenterY = tr.top + tr.height / 2;

  // Measure natural single-line tooltip dimensions (constrained only if wider than viewport)
  const prevWidth = tooltipEl.style.maxWidth;
  tooltipEl.style.maxWidth = `${maxWidth}px`;
  const tipRect = tooltipEl.getBoundingClientRect();
  tooltipEl.style.maxWidth = prevWidth;

  const tw = Math.min(maxWidth, Math.ceil(tipRect.width) || 140);
  const th = Math.ceil(tipRect.height) || 32;

  const obstacles = collectObstacleRects(anchorEl, vw, vh);

  const availableSpace: Record<TooltipPlacement, number> = {
    left: tr.left - ANCHOR_GAP - vpLeft,
    right: vpRight - (tr.right + ANCHOR_GAP),
    top: tr.top - ANCHOR_GAP - vpTop,
    bottom: vpBottom - (tr.bottom + ANCHOR_GAP),
  };

  let bestScore = Number.POSITIVE_INFINITY;
  let bestPos: ComputedPosition = {
    placement: 'left',
    left: vpLeft,
    top: vpTop,
    arrowLeft: 0,
    arrowTop: 0,
    maxWidth,
    ready: true,
  };

  order.forEach((placement, idx) => {
    let rawLeft = 0;
    let rawTop = 0;
    let fitsPrimaryAxis = false;

    if (placement === 'left') {
      rawLeft = tr.left - ANCHOR_GAP - tw;
      rawTop = anchorCenterY - th / 2;
      fitsPrimaryAxis = rawLeft >= vpLeft;
    } else if (placement === 'right') {
      rawLeft = tr.right + ANCHOR_GAP;
      rawTop = anchorCenterY - th / 2;
      fitsPrimaryAxis = rawLeft + tw <= vpRight;
    } else if (placement === 'top') {
      rawLeft = anchorCenterX - tw / 2;
      rawTop = tr.top - ANCHOR_GAP - th;
      fitsPrimaryAxis = rawTop >= vpTop;
    } else {
      rawLeft = anchorCenterX - tw / 2;
      rawTop = tr.bottom + ANCHOR_GAP;
      fitsPrimaryAxis = rawTop + th <= vpBottom;
    }

    // Shift along cross axis (and clamp inside viewport as safety net)
    const left = clamp(rawLeft, vpLeft, vpRight - tw);
    const top = clamp(rawTop, vpTop, vpBottom - th);
    const box: RectLike = {
      left,
      top,
      right: left + tw,
      bottom: top + th,
      width: tw,
      height: th,
    };

    // Heavy penalty if tooltip would have to overlap the anchor button itself after clamping
    const anchorOverlap = getOverlapArea(box, {
      left: tr.left,
      top: tr.top,
      right: tr.right,
      bottom: tr.bottom,
      width: tr.width,
      height: tr.height,
    });

    // Sum visible overlap against background content cards, navbar, footer, buttons & images
    let obstacleOverlap = 0;
    for (const obs of obstacles) {
      obstacleOverlap += getOverlapArea(box, obs);
    }

    const overflowPenalty = fitsPrimaryAxis ? 0 : 1_000_000;
    const anchorPenalty = anchorOverlap * 500;
    const collisionPenalty = obstacleOverlap * 10;
    // Reward larger open empty space on the selected side so tooltip sits in roomy clear area
    const primaryClearance =
      placement === 'left' || placement === 'right'
        ? availableSpace[placement] - tw
        : availableSpace[placement] - th;
    const spaceBonus = Math.min(260, Math.max(0, primaryClearance)) * 0.4;
    const orderTieBreak = idx * 1.5;

    const score = overflowPenalty + anchorPenalty + collisionPenalty - spaceBonus + orderTieBreak;

    if (score < bestScore) {
      bestScore = score;
      const arrowLeft = clamp(
        anchorCenterX - left - ARROW_HALF,
        ARROW_EDGE_INSET,
        Math.max(ARROW_EDGE_INSET, tw - ARROW_EDGE_INSET - ARROW_HALF * 2)
      );
      const arrowTop = clamp(
        anchorCenterY - top - ARROW_HALF,
        Math.min(ARROW_EDGE_INSET, Math.max(4, (th - ARROW_HALF * 2) / 2)),
        Math.max(4, th - Math.min(ARROW_EDGE_INSET, th / 2) - ARROW_HALF * 2)
      );

      bestPos = {
        placement,
        left,
        top,
        arrowLeft,
        arrowTop,
        maxWidth,
        ready: true,
      };
    }
  });

  return bestPos;
}

export function SmartTooltip({
  text,
  suppressed = false,
  preferredOrder = DEFAULT_ORDER,
  children,
}: SmartTooltipProps) {
  const tooltipId = useId();
  const anchorRef = useRef<HTMLElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const showTimerRef = useRef<number>(0);
  const rafRef = useRef<number>(0);

  const [isVisible, setIsVisible] = useState(false);
  const [pos, setPos] = useState<ComputedPosition>({
    placement: 'left',
    left: -9999,
    top: -9999,
    arrowLeft: 0,
    arrowTop: 0,
    maxWidth: 320,
    ready: false,
  });

  const clearShowTimer = useCallback(() => {
    if (showTimerRef.current) {
      window.clearTimeout(showTimerRef.current);
      showTimerRef.current = 0;
    }
  }, []);

  const hideNow = useCallback(() => {
    clearShowTimer();
    setIsVisible(false);
  }, [clearShowTimer]);

  const scheduleShow = useCallback(
    (delayMs: number) => {
      if (suppressed) return;
      clearShowTimer();
      showTimerRef.current = window.setTimeout(() => {
        showTimerRef.current = 0;
        setIsVisible(true);
      }, delayMs);
    },
    [clearShowTimer, suppressed]
  );

  const updatePosition = useCallback(() => {
    const anchorEl = anchorRef.current;
    const tooltipEl = tooltipRef.current;
    if (!anchorEl || !tooltipEl) return;
    setPos(computeSmartPosition(anchorEl, tooltipEl, preferredOrder));
  }, [preferredOrder]);

  const scheduleReposition = useCallback(() => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      updatePosition();
    });
  }, [updatePosition]);

  // Hide immediately when suppressed (e.g., Download modal opened)
  useEffect(() => {
    if (suppressed) {
      hideNow();
    }
  }, [suppressed, hideNow]);

  // Measure and dynamically reposition whenever visible or layout shifts
  useLayoutEffect(() => {
    if (!isVisible || suppressed) return;
    updatePosition();

    const handleScrollOrResize = () => scheduleReposition();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hideNow();
    };

    window.addEventListener('scroll', handleScrollOrResize, { capture: true, passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    window.visualViewport?.addEventListener('resize', handleScrollOrResize);
    window.visualViewport?.addEventListener('scroll', handleScrollOrResize);
    window.addEventListener('keydown', handleKeyDown);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleScrollOrResize);
      if (anchorRef.current) resizeObserver.observe(anchorRef.current);
      resizeObserver.observe(document.documentElement);
    }

    let mutationObserver: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver(handleScrollOrResize);
      mutationObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-studio-open', 'class'],
      });
    }

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      window.visualViewport?.removeEventListener('resize', handleScrollOrResize);
      window.visualViewport?.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('keydown', handleKeyDown);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
    };
  }, [isVisible, suppressed, text, updatePosition, scheduleReposition, hideNow]);

  useEffect(() => {
    return () => {
      clearShowTimer();
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [clearShowTimer]);

  const setRef = useCallback((el: HTMLElement | null) => {
    anchorRef.current = el;
  }, []);

  const anchorProps: SmartTooltipAnchorProps = {
    ref: setRef,
    'aria-describedby': isVisible && !suppressed ? tooltipId : undefined,
    onPointerEnter: () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        scheduleShow(240);
      }
    },
    onPointerLeave: () => hideNow(),
    onPointerDown: () => hideNow(),
    onFocus: (e) => {
      if (e.currentTarget.matches(':focus-visible')) {
        scheduleShow(110);
      }
    },
    onBlur: () => hideNow(),
    onTouchStart: () => scheduleShow(120),
    onTouchEnd: () => hideNow(),
    onTouchCancel: () => hideNow(),
  };

  const arrowStyle: React.CSSProperties =
    pos.placement === 'left'
      ? { right: -5, top: pos.arrowTop }
      : pos.placement === 'right'
        ? { left: -5, top: pos.arrowTop }
        : pos.placement === 'top'
          ? { bottom: -5, left: pos.arrowLeft }
          : { top: -5, left: pos.arrowLeft };

  const shouldRender = isVisible && !suppressed && typeof document !== 'undefined';

  return (
    <>
      {children(anchorProps)}
      {shouldRender
        ? createPortal(
            <div
              ref={tooltipRef}
              id={tooltipId}
              role="tooltip"
              data-smart-tooltip-root="true"
              data-placement={pos.placement}
              className={`smart-tooltip smart-tooltip--${pos.placement} ${
                pos.ready ? 'is-ready' : ''
              }`}
              style={{
                left: `${Math.round(pos.left)}px`,
                top: `${Math.round(pos.top)}px`,
                maxWidth: `${Math.round(pos.maxWidth)}px`,
              }}
            >
              <span className="smart-tooltip-label">{text}</span>
              <span
                aria-hidden="true"
                className={`smart-tooltip-arrow smart-tooltip-arrow--${pos.placement}`}
                style={arrowStyle}
              />
            </div>,
            document.body
          )
        : null}
    </>
  );
}
