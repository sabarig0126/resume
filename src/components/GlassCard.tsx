import { ReactNode } from 'react';
import { ResilientImage } from './ResilientImage';

export type GlassAccent = 'default' | 'pink' | 'lime';

export interface GlassCardImage {
  src: string;
  avifSrc?: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
}

export interface GlassCardProps {
  children?: ReactNode;
  title?: ReactNode;
  content?: ReactNode;
  image?: string | GlassCardImage;
  imageAlt?: string;
  className?: string;
  interactive?: boolean;
  strong?: boolean;
  accent?: GlassAccent;
}

const ACCENT_CLASSES: Record<GlassAccent, string> = {
  default: '',
  pink: 'glass-accent-pink',
  lime: 'glass-accent-lime',
};

export function GlassCard({
  children,
  title,
  content,
  image,
  imageAlt,
  className = '',
  interactive,
  strong = false,
  accent = 'default',
}: GlassCardProps) {
  const hasStructuredContent =
    title !== undefined || content !== undefined || image !== undefined;
  const isInteractive = interactive ?? hasStructuredContent;

  const baseClass = strong ? 'glass-surface-strong' : 'glass-surface';
  const interactiveClass = isInteractive ? 'glass-interactive' : '';
  const accentClass = ACCENT_CLASSES[accent];
  const structuredLayoutClass = hasStructuredContent
    ? 'group flex flex-col overflow-hidden rounded-2xl p-5 sm:p-6'
    : '';

  const resolvedImage: GlassCardImage | null =
    typeof image === 'string'
      ? {
          src: image,
          alt:
            imageAlt ??
            (typeof title === 'string' ? title : 'Portfolio highlight preview'),
        }
      : image ?? null;

  return (
    <div
      className={`${baseClass} ${interactiveClass} ${accentClass} ${structuredLayoutClass} ${className}`.trim()}
    >
      {resolvedImage && (
        <div className="mb-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#EC4186]/30 bg-[#081C1D]/55">
          <ResilientImage
            src={resolvedImage.src}
            avifSrc={resolvedImage.avifSrc}
            alt={resolvedImage.alt}
            fallbackTitle={
              typeof title === 'string' ? title : resolvedImage.alt
            }
            width={resolvedImage.width}
            height={resolvedImage.height}
            loading="lazy"
            className={`h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.02] ${
              resolvedImage.className ?? ''
            }`.trim()}
          />
        </div>
      )}

      {title !== undefined && (
        <h3 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-[1.75rem]">
          {title}
        </h3>
      )}

      {content !== undefined && (
        <div
          className={`${
            title !== undefined ? 'mt-2' : ''
          } font-kalam text-[15.5px] leading-relaxed text-[#FFFFFF]/90 sm:text-base`.trim()}
        >
          {content}
        </div>
      )}

      {children}
    </div>
  );
}
