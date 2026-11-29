interface RobotMascotProps {
  className?: string;
}

export const ASSISTANT_LOGO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-11-24_at_22.27.54_770d46e0.jpeg';
export const ASSISTANT_LOGO_WEBP = '/assets/aistudio/assistant-avatar.webp';
export const ASSISTANT_LOGO_AVIF = '/assets/aistudio/assistant-avatar.avif';

export function RobotMascot({ className = 'h-7 w-7' }: RobotMascotProps) {
  return (
    <picture className="contents">
      <source srcSet={ASSISTANT_LOGO_AVIF} type="image/avif" />
      <source srcSet={ASSISTANT_LOGO_WEBP} type="image/webp" />
      <img
        src={ASSISTANT_LOGO_SRC}
        alt="PEARL AI assistant avatar"
        width={44}
        height={44}
        loading="lazy"
        draggable={false}
        decoding="async"
        className={`${className} rounded-full object-cover object-center select-none`}
      />
    </picture>
  );
}
