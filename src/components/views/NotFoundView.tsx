import { motion } from 'motion/react';
import { ArrowRightIcon } from '../NextGenIcons';
import { FeatureId } from '../../types/portfolio';
import { GlassCard } from '../GlassCard';

interface NotFoundViewProps {
  onNavigateFeature: (feature: FeatureId) => void;
}

export function NotFoundView({ onNavigateFeature }: NotFoundViewProps) {
  return (
    <section className="mx-auto flex w-full max-w-none flex-1 flex-col justify-center overflow-x-clip px-3 py-6 sm:px-4 lg:max-w-[97%] lg:px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
      >
        <GlassCard
          strong
          accent="pink"
          className="mx-auto max-w-2xl rounded-2xl px-5 py-9 text-center sm:px-10 sm:py-12"
        >
          <p className="font-kalam text-xs tracking-[0.16em] text-[#C8FF00] uppercase tabular-nums">
            Error 404 · Route Not Found
          </p>
          <h1 className="mt-2.5 font-road-rage text-5xl font-normal tracking-wide text-[#FF3B30] sm:text-6xl lg:text-7xl">
            404 — Lost in the Portal
          </h1>
          <p className="mx-auto mt-3.5 max-w-lg font-kalam text-[15px] leading-relaxed text-[#FFFFFF]/88 sm:text-lg">
            The portfolio page you requested doesn&apos;t exist or may have moved. Head back to the main profile overview or explore direct contact channels.
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-3.5 sm:flex-row sm:items-center">
            <button
              type="button"
              data-sfx="custom"
              onClick={() => onNavigateFeature('overview')}
              className="touch-press inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/65 bg-[#C8FF00] px-6 py-2.5 text-sm font-bold text-[#081C1D] shadow-[0_10px_24px_-6px_rgba(8,28,29,0.58),inset_0_1.5px_0_rgba(255,255,255,0.7)] hover:brightness-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <span>Return to Overview</span>
              <ArrowRightIcon surface="light" className="h-4 w-4 text-[#081C1D]" />
            </button>
            <button
              type="button"
              data-sfx="custom"
              onClick={() => onNavigateFeature('contact')}
              className="touch-press inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/45 bg-white/18 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-md hover:border-[#EC4186] hover:bg-[#EC4186]/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <span>Contact Sabarivasan</span>
            </button>
          </div>
        </GlassCard>
      </motion.div>
    </section>
  );
}
