import { type ReactNode } from 'react';

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function SectionReveal({
  children,
  className = '',
}: SectionRevealProps) {
  return <div className={className.trim() || undefined}>{children}</div>;
}
