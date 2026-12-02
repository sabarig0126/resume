import { motion } from 'motion/react';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckVerifiedIcon,
  CpuIcon,
  ExternalPortalIcon,
  RocketIcon,
} from '../NextGenIcons';
import { prefetchViewChunk } from '../../lib/assetPreloader';
import { FeatureId } from '../../types/portfolio';
import { TiltCard } from '../TiltCard';

interface ProjectsViewProps {
  onNavigateFeature: (feature: FeatureId) => void;
}

const PEARL_AI_URL = 'https://pearl-ai-op97.onrender.com/';

const PEARL_AI_FEATURES: readonly string[] = [
  'AI chat',
  'AI image generation',
  'Login & Registration',
  'Chat history',
  'File upload',
  'User settings',
];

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
          Projects &amp; Builds
        </h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
        className="mt-4 flex flex-1 flex-col gap-5 sm:mt-6"
      >
        <TiltCard
          maxTiltDeg={2.4}
          glowColor="pink"
          scaleOnHover={1.005}
          className="glass-surface-strong glass-interactive glass-accent-pink flex flex-1 flex-col justify-between rounded-2xl p-5 sm:p-8 lg:p-9"
        >
          <div className="relative z-20 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
            {/* Left Column: Title, Description, Technology, Status & Launch Button */}
            <div className="flex min-w-0 flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-2 rounded-lg border border-[#EC4186]/45 bg-[#081C1D]/85 px-3 py-1 font-kalam text-xs font-bold text-[#C8FF00] tabular-nums">
                    <RocketIcon surface="dark" tone="lime" className="h-4 w-4 shrink-0" />
                    <span>01 · Featured Project</span>
                  </span>
                  <span className="inline-flex items-center rounded-lg border border-white/30 bg-white/10 px-3 py-1 font-kalam text-xs text-[#FFFFFF]">
                    <span className="text-[#FFFFFF]/75">Status:&nbsp;</span>
                    <strong className="font-bold text-[#C8FF00]">
                      BASIC MODEL – Further Development
                    </strong>
                  </span>
                </div>

                <h2 className="mt-4 font-road-rage text-4xl font-normal leading-none tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.4rem]">
                  Pearl AI
                </h2>

                <p className="mt-3 max-w-2xl font-kalam text-[15px] leading-relaxed text-[#FFFFFF]/90 sm:mt-4 sm:text-lg">
                  Developed a{' '}
                  <strong className="font-bold text-[#C8FF00]">BASIC MODEL</strong>{' '}
                  AI assistant using existing AI APIs.
                </p>

                {/* Technology & Project Status Metadata Cards */}
                <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-white/25 pt-5 sm:grid-cols-2 sm:gap-4">
                  <div className="rounded-xl border border-white/25 bg-[#081C1D]/65 p-3.5 sm:p-4">
                    <dt className="flex items-center gap-2 font-caveat text-lg font-normal tracking-wide text-[#FEF309]">
                      <CpuIcon surface="dark" tone="pink" className="h-4.5 w-4.5 shrink-0" />
                      <span>Technology</span>
                    </dt>
                    <dd className="mt-1 font-kalam text-sm font-semibold text-[#FFFFFF] sm:text-[15px]">
                      TypeScript, AI API Integration
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#EC4186]/40 bg-[#081C1D]/65 p-3.5 sm:p-4">
                    <dt className="font-caveat text-lg font-normal tracking-wide text-[#FEF309]">
                      Project Status
                    </dt>
                    <dd className="mt-1 font-kalam text-sm font-bold text-[#C8FF00] sm:text-[15px]">
                      BASIC MODEL – Further Development
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Primary Liquid Glass Launch CTA */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={PEARL_AI_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-sfx="custom"
                  aria-label="Open PEARL AI in a new tab"
                  className="group/btn touch-press relative inline-flex min-h-[50px] w-full shrink-0 items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-white/75 bg-[#C8FF00] px-7 py-3 font-kalam text-base font-bold tracking-wider text-[#081C1D] shadow-[0_12px_28px_-6px_rgba(8,28,29,0.72),0_0_24px_-4px_rgba(200,255,0,0.45),inset_0_1.5px_0_rgba(255,255,255,0.8)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.02] hover:border-white hover:brightness-105 hover:shadow-[0_16px_34px_-6px_rgba(8,28,29,0.8),0_0_32px_-2px_rgba(200,255,0,0.65),inset_0_1.5px_0_rgba(255,255,255,0.92)] active:translate-y-0 active:scale-[0.97] whitespace-nowrap sm:w-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/35 to-transparent"
                  />
                  <ExternalPortalIcon
                    surface="light"
                    className="relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover/btn:scale-110"
                  />
                  <span className="relative z-10 font-bold">PEARL AI</span>
                  <ArrowUpRightIcon
                    surface="light"
                    className="relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                  />
                </a>
              </div>
            </div>

            {/* Right Column: Project Features */}
            <div className="min-w-0 rounded-2xl border border-white/25 bg-[#081C1D]/62 p-4 shadow-inner sm:p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2 border-b border-white/25 pb-3">
                <h3 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-[1.7rem]">
                  Project Features
                </h3>
                <span className="font-kalam text-xs font-bold text-[#EC4186] tabular-nums">
                  0{PEARL_AI_FEATURES.length} Modules
                </span>
              </div>

              <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {PEARL_AI_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/[0.06] px-3.5 py-2.5 font-kalam text-sm text-[#FFFFFF] transition-colors duration-200 hover:border-[#EC4186]/55 hover:bg-white/[0.1] sm:text-[15px]"
                  >
                    <CheckVerifiedIcon
                      surface="dark"
                      tone="lime"
                      aria-hidden="true"
                      className="h-4.5 w-4.5 shrink-0"
                    />
                    <span className="min-w-0 break-words">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative z-20 mt-6 flex flex-col items-stretch justify-end gap-3 border-t border-white/25 pt-5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              data-sfx="custom"
              onPointerEnter={() => prefetchViewChunk('certifications')}
              onFocus={() => prefetchViewChunk('certifications')}
              onClick={() => onNavigateFeature('certifications')}
              className="touch-press inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/45 bg-white/14 px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] backdrop-blur-md transition-colors hover:border-[#C8FF00] hover:bg-[#C8FF00]/18 hover:text-[#C8FF00] whitespace-nowrap sm:w-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <span>View Certifications</span>
              <ArrowRightIcon surface="dark" tone="lime" className="h-4 w-4" />
            </button>
            <button
              type="button"
              data-sfx="custom"
              onPointerEnter={() => prefetchViewChunk('achievements')}
              onFocus={() => prefetchViewChunk('achievements')}
              onClick={() => onNavigateFeature('achievements')}
              className="touch-press inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/45 bg-white/14 px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] backdrop-blur-md transition-colors hover:border-[#EC4186] hover:bg-[#EC4186]/25 whitespace-nowrap sm:w-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <span>View Achievements</span>
            </button>
          </div>
        </TiltCard>
      </motion.div>
    </section>
  );
}
