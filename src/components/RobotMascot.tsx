interface RobotMascotProps {
  className?: string;
}

export const ASSISTANT_LOGO_SRC = '/assets/aistudio/luna-moon-logo.png';

export function RobotMascot({ className = 'h-7 w-7' }: RobotMascotProps) {
  return (
    <img
      src={ASSISTANT_LOGO_SRC}
      alt="Luna🌜 logo"
      width={44}
      height={44}
      loading="eager"
      draggable={false}
      decoding="async"
      className={`${className} rotate-[20deg] object-contain select-none`}
    />
  );
}
