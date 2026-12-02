import { motion } from 'motion/react';
import { PROFILE, PROOF_METRICS } from '../../data/projects';
import { prefetchViewChunk } from '../../lib/assetPreloader';
import { FeatureId } from '../../types/portfolio';
import { AnimatedCounter } from '../AnimatedCounter';
import { GlassCard } from '../GlassCard';
import { Reference3DIcon } from '../Reference3DIcon';
import { SectionReveal } from '../SectionReveal';
import { TiltCard } from '../TiltCard';

interface OverviewViewProps {
  onNavigateFeature: (feature: FeatureId) => void;
}

export function OverviewView({ onNavigateFeature }: OverviewViewProps) {
  return (
    <section className="relative flex w-full flex-1 flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#EC4186]/4 to-[#081C1D]/82"
      />

      <div className="relative mx-auto flex w-full max-w-none flex-1 flex-col justify-between px-3 py-4 sm:px-4 sm:py-6 md:py-6 lg:max-w-[97%] lg:px-4 lg:py-5 xl:py-6">
        <div className="grid flex-1 grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12 lg:items-center lg:gap-8 xl:gap-12">
          {/* Left: About Me & Career Objective */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-w-0 flex-col justify-center lg:col-span-7"
          >
            <div>
              <h1 className="font-road-rage text-[2.45rem] font-normal leading-[1.04] tracking-[0.02em] text-[#FF3B30] drop-shadow-[0_6px_22px_rgba(8,28,29,0.55)] sm:text-5xl lg:text-[3.75rem] xl:text-[4.35rem] [text-wrap:balance]">
                Sabarivasan&apos;s Profile
              </h1>

              <div className="mt-4 space-y-4 sm:mt-6 sm:space-y-5 lg:mt-5 lg:space-y-4">
                <div>
                  <h2 className="font-caveat text-xl font-normal tracking-wide text-[#FEF309] sm:text-2xl">
                    About Me
                  </h2>
                  <p className="mt-1.5 max-w-[74ch] text-[15px] leading-relaxed text-[#FFFFFF]/88 sm:text-base xl:text-[1.08rem]">
                    {PROFILE.aboutLead}
                  </p>
                </div>

                <div className="border-t border-white/25 pt-4 sm:pt-5 lg:pt-4">
                  <h2 className="font-caveat text-xl font-normal tracking-wide text-[#FEF309] sm:text-2xl">
                    Career Objective
                  </h2>
                  <p className="mt-1.5 max-w-[74ch] text-[14.5px] leading-relaxed text-[#FFFFFF]/88 sm:text-[15.5px] xl:text-[1.04rem]">
                    {PROFILE.careerObjective}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Personal Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.1, delay: 0.02, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-w-0 justify-start lg:col-span-5 lg:justify-end"
          >
            <TiltCard
              maxTiltDeg={2.4}
              glowColor="pink"
              className="w-full rounded-2xl"
            >
            <GlassCard
              strong
              interactive
              accent="pink"
              className="flex w-full flex-col justify-between rounded-2xl p-5 text-[#FFFFFF] sm:p-6 lg:p-6 xl:p-7"
            >
              <div>
                <p className="font-caveat text-lg font-normal tracking-wide text-[#FEF309]">
                  Candidate Profile
                </p>
                <h2 className="mt-0.5 font-caveat text-3xl font-normal tracking-wide text-[#FEF309] sm:text-[2.1rem]">
                  {PROFILE.name}
                </h2>

                <dl className="mt-4 space-y-3 border-t border-white/25 pt-4 text-sm sm:mt-5 sm:space-y-3.5 sm:pt-5 sm:text-[15px]">
                  <div>
                    <dt className="text-xs text-[#FFFFFF]/78 sm:text-[13px]">Department</dt>
                    <dd className="mt-0.5 font-medium text-[#FFFFFF]">
                      Artificial Intelligence &amp; Data Science
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-[#FFFFFF]/78 sm:text-[13px]">College</dt>
                    <dd className="mt-0.5 font-medium text-[#FFFFFF]">
                      {PROFILE.college}
                    </dd>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div className="min-w-0">
                      <dt className="text-xs text-[#FFFFFF]/78 sm:text-[13px]">Year</dt>
                      <dd className="mt-0.5 font-semibold text-[#C8FF00]">
                        {PROFILE.yearLabel}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-xs text-[#FFFFFF]/78 sm:text-[13px]">Location</dt>
                      <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-[#FFFFFF]">
                        <Reference3DIcon name="map-pin" surface="dark" tone="silver" className="h-5 w-5 shrink-0" />
                        <span className="truncate">{PROFILE.location}</span>
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="mt-5 border-t border-white/25 pt-4 sm:mt-6 sm:pt-5">
                <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    data-sfx="custom"
                    onPointerEnter={() => prefetchViewChunk('resume')}
                    onFocus={() => prefetchViewChunk('resume')}
                    onClick={() => onNavigateFeature('resume')}
                    className="touch-press inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/65 bg-[#C8FF00] px-4 py-2 text-sm font-bold text-[#081C1D] shadow-[0_10px_24px_-6px_rgba(8,28,29,0.58),inset_0_1.5px_0_rgba(255,255,255,0.65)] hover:brightness-105 whitespace-nowrap sm:w-auto sm:flex-1 cursor-pointer"
                  >
                    <Reference3DIcon name="file-text" surface="light" className="h-5 w-5 shrink-0" />
                    <span>Open Resume</span>
                  </button>
                  <button
                    type="button"
                    data-sfx="custom"
                    onPointerEnter={() => prefetchViewChunk('portfolioPdf')}
                    onFocus={() => prefetchViewChunk('portfolioPdf')}
                    onClick={() => onNavigateFeature('portfolioPdf')}
                    className="touch-press inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/45 bg-white/18 px-4 py-2 text-sm font-semibold text-[#FFFFFF] backdrop-blur-md hover:border-[#EC4186] hover:bg-[#EC4186]/25 whitespace-nowrap sm:w-auto sm:flex-1 cursor-pointer"
                  >
                    <Reference3DIcon name="folder" surface="dark" tone="silver" className="h-5 w-5 shrink-0" />
                    <span>Open Portfolio</span>
                  </button>
                </div>
              </div>
            </GlassCard>
            </TiltCard>
          </motion.div>
        </div>

        {/* 4-Column Academic & Credential Summary Boxes */}
        <SectionReveal className="below-fold-defer">
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/25 pt-4 sm:mt-6 sm:grid-cols-2 sm:gap-4 sm:pt-5 lg:mt-5 lg:grid-cols-4 lg:gap-4 lg:pt-4">
          {PROOF_METRICS.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.09,
                delay: idx * 0.015,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="h-full min-w-0"
            >
              <TiltCard
                maxTiltDeg={4}
                glowColor={idx % 2 === 1 ? 'lime' : 'pink'}
                className="glass-surface glass-interactive flex h-full flex-col justify-between space-y-1.5 rounded-2xl p-4 sm:p-5"
              >
                <div className="font-road-rage text-3xl font-normal tracking-wide text-[#FF3B30] tabular-nums sm:text-4xl lg:text-[2.2rem] xl:text-[2.45rem]">
                  <AnimatedCounter value={metric.value} />
                </div>
                <div className="font-kalam text-[15px] font-bold text-[#FFFFFF] sm:text-base">
                  {metric.label}
                </div>
                <p className="font-kalam text-[13px] leading-snug text-[#FFFFFF]/85 sm:text-[13.5px]">
                  {metric.context}
                </p>
              </TiltCard>
            </motion.div>
          ))}
        </div>
        </SectionReveal>

        <div className="below-fold-defer mt-4 grid grid-cols-1 gap-3 sm:mt-5 md:grid-cols-2 lg:mt-4">
          <p className="nav-hint-glass relative flex h-full w-full items-center justify-center rounded-xl px-4 py-2.5 text-center text-xs leading-relaxed text-[#FFFFFF] sm:px-5 sm:py-3 sm:text-[13px]">
            <span aria-hidden="true" className="nav-hint-sweep" />
            <span className="relative z-10">
              Use the <span className="nav-hint-menu">Menu</span> at the top right to explore Achievements, Technical Skills, Certifications, Education, Projects, Resume, Portfolio, and Contact.
            </span>
          </p>

          <p className="nav-hint-glass relative flex h-full w-full items-center justify-center rounded-xl px-4 py-2.5 text-center text-xs leading-relaxed text-[#FFFFFF] sm:px-5 sm:py-3 sm:text-[13px]">
            <span aria-hidden="true" className="nav-hint-sweep" />
            <span className="relative z-10">
              Use the <span className="nav-hint-menu">App Logo</span> at the top left to explore my About Me Highlight Card.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
