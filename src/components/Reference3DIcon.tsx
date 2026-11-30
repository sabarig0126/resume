import type { ImgHTMLAttributes } from 'react';

export type Reference3DIconName =
  | 'map-pin'
  | 'notebook'
  | 'folder'
  | 'shield'
  | 'file-text'
  | 'overview'
  | 'trophy'
  | 'cpu'
  | 'award'
  | 'education'
  | 'rocket'
  | 'layers-deck'
  | 'send'
  | 'menu'
  | 'close'
  | 'arrow-right'
  | 'arrow-up-right'
  | 'search'
  | 'check-verified'
  | 'mail'
  | 'phone'
  | 'linkedin'
  | 'github'
  | 'external-portal'
  | 'chevron-prev'
  | 'chevron-next'
  | 'chevron-down'
  | 'zoom-in'
  | 'image-broken'
  | 'alert-circle'
  | 'check'
  | 'copy'
  | 'refresh'
  | 'stop-square'
  | 'trash';

export interface Reference3DIconProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'children'> {
  name: Reference3DIconName;
  className?: string;
  alt?: string;
  strokeWidth?: number | string;
}

const ICON_SOURCES: Record<Reference3DIconName, string> = {
  'map-pin': '/assets/icons-3d/map-pin.webp',
  notebook: '/assets/icons-3d/notebook.webp',
  folder: '/assets/icons-3d/folder.webp',
  shield: '/assets/icons-3d/shield.webp',
  'file-text': '/assets/icons-3d/file-text.webp',
  overview: '/assets/icons-3d/overview.webp',
  trophy: '/assets/icons-3d/trophy.webp',
  cpu: '/assets/icons-3d/cpu.webp',
  award: '/assets/icons-3d/award.webp',
  education: '/assets/icons-3d/education.webp',
  rocket: '/assets/icons-3d/rocket.webp',
  'layers-deck': '/assets/icons-3d/layers-deck.webp',
  send: '/assets/icons-3d/send.webp',
  menu: '/assets/icons-3d/menu.webp',
  close: '/assets/icons-3d/close.webp',
  'arrow-right': '/assets/icons-3d/arrow-right.webp',
  'arrow-up-right': '/assets/icons-3d/arrow-up-right.webp',
  search: '/assets/icons-3d/search.webp',
  'check-verified': '/assets/icons-3d/check-verified.webp',
  mail: '/assets/icons-3d/mail.webp',
  phone: '/assets/icons-3d/phone.webp',
  linkedin: '/assets/icons-3d/linkedin.webp',
  github: '/assets/icons-3d/github.webp',
  'external-portal': '/assets/icons-3d/external-portal.webp',
  'chevron-prev': '/assets/icons-3d/chevron-prev.webp',
  'chevron-next': '/assets/icons-3d/chevron-next.webp',
  'chevron-down': '/assets/icons-3d/chevron-down.webp',
  'zoom-in': '/assets/icons-3d/zoom-in.webp',
  'image-broken': '/assets/icons-3d/image-broken.webp',
  'alert-circle': '/assets/icons-3d/alert-circle.webp',
  check: '/assets/icons-3d/check.webp',
  copy: '/assets/icons-3d/copy.webp',
  refresh: '/assets/icons-3d/refresh.webp',
  'stop-square': '/assets/icons-3d/stop-square.webp',
  trash: '/assets/icons-3d/trash.webp',
};

export function Reference3DIcon({
  name,
  className = 'h-6 w-6 shrink-0',
  alt = '',
  strokeWidth: _strokeWidth,
  width = 144,
  height = 144,
  loading = 'eager',
  decoding = 'async',
  draggable = false,
  ...rest
}: Reference3DIconProps) {
  const isDecorative = alt.length === 0;

  return (
    <img
      src={ICON_SOURCES[name]}
      alt={alt}
      aria-hidden={isDecorative ? true : undefined}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      draggable={draggable}
      {...rest}
      className={`inline-block select-none object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.58)] ${className}`.trim()}
    />
  );
}
