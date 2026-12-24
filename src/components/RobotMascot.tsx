interface RobotMascotProps {
  className?: string;
}

export const ASSISTANT_LOGO_SRC = '/assets/aistudio/luna-moon-logo-192.webp';

export function RobotMascot({ className = 'h-7 w-7' }: RobotMascotProps) {
  return (
    <picture className="contents">
      <source
        srcSet="/assets/aistudio/luna-moon-logo-96.webp 96w, /assets/aistudio/luna-moon-logo-192.webp 192w"
        sizes="44px"
        type="image/webp"
      />
      <img
        src="/assets/aistudio/luna-moon-logo-192.webp"
        alt="Luna🌜 logo"
        width={44}
        height={44}
        loading="lazy"
        draggable={false}
        decoding="async"
        className={`${className} rotate-[20deg] object-contain select-none`}
      />
    </picture>
  );
}
