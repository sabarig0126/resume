import { motion } from 'motion/react';
import { ArrowRightIcon } from '../NextGenIcons';
import { prefetchViewChunk } from '../../lib/assetPreloader';
import { FeatureId } from '../../types/portfolio';
import { Reference3DIcon } from '../Reference3DIcon';
import { TiltCard } from '../TiltCard';

interface ProjectsViewProps {
  onNavigateFeature: (feature: FeatureId) => void;
}

export function ProjectsView({
  onNavigateFeature,
}: ProjectsViewProps) {
  return (
    <section className="mx-auto flex w-full max-w-none flex-1 flex-col overflow-x-clip px-3 py-4 sm:px-4 sm:py-6 md:py-6 lg:max-w-[97%] lg:px-4">
      <div className="shrink-0 border-b border-white/25 pb-4 sm:pb-5">
        <p className="font-kalam text-xs text-[#C8FF00] tabular-nums">
          06 · Projects
        </p>
        <h1 className="mt-1.5 font-road-rage text-[2.2rem] font-normal leading-[1.06] tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.35rem] [text-wrap:balance]">
          Projects Coming Soon
        </h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
        className="mt-4 flex flex-1 flex-col sm:mt-6"
      >
        <TiltCard
          maxTiltDeg={2.5}
          glowColor="pink"
          scaleOnHover={1.006}
          className="glass-surface-strong glass-interactive glass-accent-pink flex flex-1 flex-col justify-center rounded-2xl px-5 py-8 sm:px-10 sm:py-10 md:py-12"
        >
          <div className="relative z-20 mx-auto max-w-2xl text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/40 bg-white/18 shadow-inner sm:h-18 sm:w-18">
              <Reference3DIcon name="folder" surface="dark" tone="silver" className="h-10 w-10 sm:h-12 sm:w-12" />
            </div>
            <h2 className="mt-4 font-road-rage text-3xl font-normal tracking-wide text-[#FF3B30] sm:mt-5 sm:text-5xl lg:text-[3.25rem]">
              Projects Coming Soon
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-[#FFFFFF]/88 sm:mt-4 sm:text-lg">
              No completed projects have been published yet. As I continue my 2nd-year B.Tech studies in Artificial Intelligence and Data Science, upcoming academic and hands-on projects will be shared here once completed.
            </p>
          </div>

          <div className="relative z-20 mt-6 flex flex-col items-stretch justify-center gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <button
              type="button"
              data-sfx="custom"
              onPointerEnter={() => prefetchViewChunk('certifications')}
              onFocus={() => prefetchViewChunk('certifications')}
              onClick={() => onNavigateFeature('certifications')}
              className="touch-press inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/65 bg-[#C8FF00] px-6 py-3 text-sm font-bold text-[#081C1D] shadow-[0_10px_24px_-6px_rgba(8,28,29,0.58),inset_0_1.5px_0_rgba(255,255,255,0.65)] hover:brightness-105 whitespace-nowrap sm:w-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <span>View Certifications</span>
              <ArrowRightIcon surface="light" className="h-4 w-4 text-[#081C1D]" />
            </button>
            <button
              type="button"
              data-sfx="custom"
              onPointerEnter={() => prefetchViewChunk('achievements')}
              onFocus={() => prefetchViewChunk('achievements')}
              onClick={() => onNavigateFeature('achievements')}
              className="touch-press inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/45 bg-white/18 px-6 py-3 text-sm font-semibold text-[#FFFFFF] backdrop-blur-md hover:border-[#EC4186] hover:bg-[#EC4186]/25 whitespace-nowrap sm:w-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <span>View Achievements</span>
            </button>
          </div>
        </TiltCard>
      </motion.div>
    </section>
  );
}
