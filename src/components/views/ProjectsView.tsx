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
    <section className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col overflow-x-clip px-4 py-6 sm:px-6 sm:py-10 md:px-10 md:py-12">
      <div className="shrink-0 border-b border-white/25 pb-5 sm:pb-7">
        <p className="font-kalam text-xs text-[#FEF309] tabular-nums">
          06 · Projects
        </p>
        <h1 className="mt-2 font-road-rage text-[2.2rem] font-normal leading-[1.06] tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.35rem] [text-wrap:balance]">
          Projects Coming Soon
        </h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 flex flex-1 flex-col sm:mt-8"
      >
        <TiltCard
          maxTiltDeg={2.5}
          glowColor="pink"
          scaleOnHover={1.006}
          className="glass-surface-strong glass-interactive glass-accent-pink flex flex-1 flex-col justify-center rounded-2xl px-6 py-12 sm:px-12 sm:py-16 md:py-20"
        >
          <div className="relative z-20 mx-auto max-w-2xl text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/40 bg-white/18 shadow-inner sm:h-20 sm:w-20">
              <Reference3DIcon name="folder" surface="dark" tone="silver" className="h-11 w-11 sm:h-13 sm:w-13" />
            </div>
            <h2 className="mt-6 font-road-rage text-4xl font-normal tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.25rem]">
              Projects Coming Soon
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#FCEBF3] sm:text-lg">
              No completed projects have been published yet. As I continue my 2nd-year B.Tech studies in Artificial Intelligence and Data Science, upcoming academic and hands-on projects will be shared here once completed.
            </p>
          </div>

          <div className="relative z-20 mt-8 flex flex-col items-stretch justify-center gap-3.5 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <button
              type="button"
              data-sfx="custom"
              onPointerEnter={() => prefetchViewChunk('certifications')}
              onFocus={() => prefetchViewChunk('certifications')}
              onClick={() => onNavigateFeature('certifications')}
              className="touch-press inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/65 bg-gradient-to-r from-[#FF9900] via-[#FF9900] to-[#FEF309] px-6 py-3 text-sm font-bold text-[#38124A] shadow-[0_10px_24px_-6px_rgba(56,18,74,0.58),inset_0_1.5px_0_rgba(255,255,255,0.7)] hover:brightness-105 whitespace-nowrap sm:w-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900]"
            >
              <span>View Certifications</span>
              <ArrowRightIcon surface="light" className="h-4 w-4 text-[#38124A]" />
            </button>
            <button
              type="button"
              data-sfx="custom"
              onPointerEnter={() => prefetchViewChunk('achievements')}
              onFocus={() => prefetchViewChunk('achievements')}
              onClick={() => onNavigateFeature('achievements')}
              className="touch-press inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/45 bg-white/18 px-6 py-3 text-sm font-semibold text-[#FFFFFF] backdrop-blur-md hover:border-[#FF9900] hover:bg-[#FF9900]/25 whitespace-nowrap sm:w-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900]"
            >
              <span>View Achievements</span>
            </button>
          </div>
        </TiltCard>
      </motion.div>
    </section>
  );
}
