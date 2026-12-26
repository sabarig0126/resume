import { useEffect } from 'react';
import { MM_TO_PT, type ResumeScene } from '../lib/lunaResumeLayout';

interface ResumeScenePreviewProps {
  scene: ResumeScene;
}

export function ResumeScenePreview({ scene }: ResumeScenePreviewProps) {
  useEffect(() => {
    document.fonts?.ready?.catch(() => {});
  }, [scene]);

  const imagePrimitives = scene.primitives.filter(
    (p): p is Extract<typeof p, { kind: 'image' }> => p.kind === 'image'
  );

  return (
    <div
      data-resume-preview-page="1"
      className="relative w-full overflow-hidden rounded-[4px] border border-[#BDB8AC] bg-[#F5F2EB] shadow-[0_22px_54px_-16px_rgba(0,0,0,0.75)]"
      style={{ aspectRatio: `${scene.widthMm} / ${scene.heightMm}` }}
    >
      <svg
        viewBox={`0 0 ${scene.widthMm} ${scene.heightMm}`}
        width="100%"
        height="100%"
        role="img"
        aria-label="Exact single-page website Resume PDF preview matching downloaded PDF"
        className="block h-full w-full select-text"
        style={{
          shapeRendering: 'geometricPrecision',
          textRendering: 'geometricPrecision',
        }}
      >
        {scene.primitives.map((p, idx) => {
          if (p.kind === 'rect') {
            return (
              <rect
                key={idx}
                x={p.x}
                y={p.y}
                width={p.w}
                height={p.h}
                rx={p.rx ?? 0}
                ry={p.rx ?? 0}
                fill={p.fill ?? 'none'}
                stroke={p.stroke ?? 'none'}
                strokeWidth={p.strokeWidth ?? 0}
                opacity={p.opacity}
              />
            );
          }

          if (p.kind === 'line') {
            return (
              <line
                key={idx}
                x1={p.x1}
                y1={p.y1}
                x2={p.x2}
                y2={p.y2}
                stroke={p.color}
                strokeWidth={p.width}
                strokeDasharray={p.dash ? p.dash.join(' ') : undefined}
              />
            );
          }

          if (p.kind === 'circle') {
            return (
              <circle
                key={idx}
                cx={p.cx}
                cy={p.cy}
                r={p.r}
                fill={p.fill}
              />
            );
          }

          if (p.kind === 'image') {
            return null;
          }

          const fontSizeMm = p.fontSizePt / MM_TO_PT;
          const isBold = p.fontStyle === 'bold' || p.fontStyle === 'bolditalic';
          const isItalic = p.fontStyle === 'italic' || p.fontStyle === 'bolditalic';
          const anchor =
            p.align === 'center' ? 'middle' : p.align === 'right' ? 'end' : 'start';
          const cssFontFamily =
            p.fontRole === 'serif'
              ? '"LunaDocSerif", Georgia, "Times New Roman", Times, serif'
              : '"LunaDocSans", Arial, Helvetica, sans-serif';

          return (
            <text
              key={idx}
              x={p.x}
              y={p.y}
              fill={p.color}
              fontFamily={cssFontFamily}
              fontSize={fontSizeMm}
              fontWeight={isBold ? 700 : 400}
              fontStyle={isItalic ? 'italic' : 'normal'}
              textAnchor={anchor}
              style={p.letterSpacingEm ? { letterSpacing: `${p.letterSpacingEm}em` } : undefined}
            >
              {p.lines.map((line, li) => (
                <tspan key={li} x={p.x} y={p.y + li * p.lineHeightMm}>
                  {line}
                </tspan>
              ))}
            </text>
          );
        })}
      </svg>

      {/* Positioned <img> overlay preserves crisp PNG rendering with zero SVG href attributes */}
      {imagePrimitives.map((img, idx) => (
        <img
          key={`img-${idx}`}
          src={img.src}
          alt={img.alt ?? 'Sabarivasan G official portfolio app logo'}
          draggable={false}
          className="pointer-events-none absolute object-contain"
          style={{
            left: `${(img.x / scene.widthMm) * 100}%`,
            top: `${(img.y / scene.heightMm) * 100}%`,
            width: `${(img.w / scene.widthMm) * 100}%`,
            height: `${(img.h / scene.heightMm) * 100}%`,
          }}
        />
      ))}
    </div>
  );
}
