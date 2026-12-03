interface RobotMascotProps {
  className?: string;
}

export const ASSISTANT_LOGO_SRC =
  '/assets/aistudio/Glowing_Golden_Crescent_Moon_ed818310.png';

export function RobotMascot({ className = 'h-7 w-7' }: RobotMascotProps) {
  return (
    <img
      src={ASSISTANT_LOGO_SRC}
      alt="Luna🌙 logo"
      width={44}
      height={44}
      loading="eager"
      draggable={false}
      decoding="async"
      className={`${className} rotate-[20deg] scale-[0.94] rounded-full object-contain contrast-110 mix-blend-screen select-none drop-shadow-[0_0_8px_rgba(255,215,64,0.75)]`}
    />
  );
}
