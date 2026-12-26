import { useLayoutEffect, useRef, useState } from 'react';
import {
  PX_PER_IN,
  SLIDE_H_IN,
  SLIDE_W_IN,
  STAGE_H_PX,
  STAGE_W_PX,
  type PortfolioSlideScene,
  type WebsiteSlideFont,
} from '../lib/lunaPortfolioSlideLayout';

interface PortfolioSlideScenePreviewProps {
  scene: PortfolioSlideScene;
  slideNumber: number;
}

const PT_TO_PX = PX_PER_IN / 72; // 1.33333px per pt (exact PowerPoint CSS match)

function fontStack(face: WebsiteSlideFont): string {
  return face === 'Road Rage'
    ? "'Road Rage', 'Kalam', cursive"
    : "'Kalam', system-ui, sans-serif";
}

export function PortfolioSlideScenePreview({
  scene,
  slideNumber,
}: PortfolioSlideScenePreviewProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.65);

  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setScale(w / STAGE_W_PX);
      }
    };

    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <div
      ref={hostRef}
      data-slide-preview-number={slideNumber}
      className="relative w-full overflow-hidden rounded-lg border border-white/20 bg-[#081C1D] shadow-[0_20px_50px_-16px_rgba(0,0,0,0.72)]"
      style={{ aspectRatio: `${SLIDE_W_IN} / ${SLIDE_H_IN}` }}
    >
      <div
        className="relative origin-top-left select-text"
        style={{
          width: `${STAGE_W_PX}px`,
          height: `${STAGE_H_PX}px`,
          backgroundColor: scene.backgroundHex,
          backgroundImage:
            'linear-gradient(135deg, #081C1D 0%, #081C1D 54%, #2A212C 100%)',
          transform: `scale(${scale})`,
          fontFamily: "'Kalam', system-ui, sans-serif",
        }}
      >
        {/* Subtle diagonal glass sheen matching PortfolioPdfView.tsx */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(122deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.03) 28%, transparent 52%)',
          }}
        />

        {scene.primitives.map((p, idx) => {
          if (p.kind === 'rect') {
            return (
              <div
                key={idx}
                className="pointer-events-none absolute box-border"
                style={{
                  left: `${p.x * PX_PER_IN}px`,
                  top: `${p.y * PX_PER_IN}px`,
                  width: `${p.w * PX_PER_IN}px`,
                  height: `${p.h * PX_PER_IN}px`,
                  borderRadius: p.rx ? `${p.rx * PX_PER_IN}px` : undefined,
                  backgroundColor: p.fill ?? 'transparent',
                  border:
                    p.stroke && (p.strokeWidthPt ?? 0) > 0
                      ? `${(p.strokeWidthPt ?? 0.75) * PT_TO_PX}px solid ${p.stroke}`
                      : undefined,
                }}
              />
            );
          }

          if (p.kind === 'line') {
            const dx = Math.abs(p.x2 - p.x1);
            const dy = Math.abs(p.y2 - p.y1);
            const thicknessPx = Math.max(1, p.widthPt * PT_TO_PX);
            const isVertical = dy > dx;
            return (
              <div
                key={idx}
                className="pointer-events-none absolute"
                style={{
                  left: `${Math.min(p.x1, p.x2) * PX_PER_IN}px`,
                  top: `${Math.min(p.y1, p.y2) * PX_PER_IN}px`,
                  width: `${isVertical ? thicknessPx : Math.max(1, dx * PX_PER_IN)}px`,
                  height: `${isVertical ? Math.max(1, dy * PX_PER_IN) : thicknessPx}px`,
                  backgroundColor: p.color,
                }}
              />
            );
          }

          if (p.kind === 'image') {
            return (
              <img
                key={idx}
                src={p.src}
                alt={p.alt ?? ''}
                draggable={false}
                className="pointer-events-none absolute object-contain"
                style={{
                  left: `${p.x * PX_PER_IN}px`,
                  top: `${p.y * PX_PER_IN}px`,
                  width: `${p.w * PX_PER_IN}px`,
                  height: `${p.h * PX_PER_IN}px`,
                  opacity: p.opacity ?? 1,
                }}
              />
            );
          }

          const justify =
            p.valign === 'middle'
              ? 'center'
              : p.valign === 'bottom'
                ? 'flex-end'
                : 'flex-start';

          return (
            <div
              key={idx}
              className="absolute flex flex-col overflow-hidden whitespace-pre-wrap"
              style={{
                left: `${p.x * PX_PER_IN}px`,
                top: `${p.y * PX_PER_IN}px`,
                width: `${p.w * PX_PER_IN}px`,
                height: `${p.h * PX_PER_IN}px`,
                justifyContent: justify,
                fontSize: `${p.fontSizePt * PT_TO_PX}px`,
                fontWeight: p.bold ? 700 : 400,
                fontStyle: p.italic ? 'italic' : 'normal',
                color: p.color,
                textAlign: p.align ?? 'left',
                lineHeight: p.lineSpacingMultiple ?? 1.25,
                letterSpacing:
                  p.charSpacingPt !== undefined
                    ? `${p.charSpacingPt * PT_TO_PX}px`
                    : undefined,
                fontFamily: fontStack(p.fontFace),
              }}
            >
              {p.runs && p.runs.length > 0 ? (
                <div className="w-full">
                  {p.runs.map((run, ri) => (
                    <span
                      key={ri}
                      style={{
                        color: run.color ?? p.color,
                        fontWeight:
                          run.bold !== undefined ? (run.bold ? 700 : 400) : undefined,
                        fontStyle:
                          run.italic !== undefined
                            ? run.italic
                              ? 'italic'
                              : 'normal'
                            : undefined,
                        fontSize:
                          run.fontSizePt !== undefined
                            ? `${run.fontSizePt * PT_TO_PX}px`
                            : undefined,
                      }}
                    >
                      {run.text}
                      {run.breakLine ? <br /> : null}
                    </span>
                  ))}
                </div>
              ) : (
                p.text ?? ''
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
