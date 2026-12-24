import { motion } from 'motion/react';
import { PROFILE, PROOF_METRICS } from '../../data/projects';
import { FeatureId } from '../../types/portfolio';
import { AnimatedCounter } from '../AnimatedCounter';
import { GlassCard } from '../GlassCard';
import { Reference3DIcon } from '../Reference3DIcon';
import { SectionReveal } from '../SectionReveal';
import { TiltCard } from '../TiltCard';

interface OverviewViewProps {
  onNavigateFeature?: (feature: FeatureId) => void;
}

export function OverviewView(_props: OverviewViewProps) {
  return (
    <section className="relative flex w-full flex-1 flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#EC4186]/4 to-[#081C1D]/82"
      />

      <div className="relative mx-auto flex w-full max-w-[96%] flex-1 flex-col justify-between px-3 py-5 sm:max-w-[94%] sm:px-5 sm:py-7 lg:max-w-[90%] lg:px-6 lg:pt-[clamp(0.8rem,2.1dvh,2.1rem)] lg:pb-[clamp(2.4rem,3.6dvh,3rem)] xl:max-w-[min(88%,1520px)]">
        <div className="grid flex-1 grid-cols-1 gap-5 sm:gap-7 lg:grid-cols-12 lg:items-center lg:gap-8 xl:gap-12">
          {/* Left: About Me & Career Objective */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-w-0 flex-col justify-center lg:col-span-7"
          >
            <div>
              <h1
                data-cursor="text"
                data-glass-ripple="none"
                className="font-road-rage text-[2.6rem] font-normal leading-[1.03] tracking-[0.02em] text-[#FF3B30] drop-shadow-[0_6px_22px_rgba(8,28,29,0.55)] sm:text-[3.25rem] lg:text-[clamp(3.05rem,4.55vw,4.35rem)] [text-wrap:balance]"
              >
                Sabarivasan&apos;s Profile
              </h1>

              <div className="mt-4 space-y-4 sm:mt-5 sm:space-y-5 lg:mt-[clamp(0.7rem,1.7dvh,1.4rem)] lg:space-y-[clamp(0.7rem,1.5dvh,1.2rem)]">
                <div>
                  <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-[1.65rem]">
                    About Me
                  </h2>
                  <p className="mt-2 max-w-[74ch] text-base leading-relaxed text-[#FFFFFF]/90 sm:text-[17px] xl:text-[1.12rem]">
                    {PROFILE.aboutLead}
                  </p>
                </div>

                <div className="border-t border-white/25 pt-4 sm:pt-5 lg:pt-[clamp(0.7rem,1.5dvh,1.2rem)]">
                  <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-[1.65rem]">
                    Career Objective
                  </h2>
                  <p className="mt-1.5 max-w-[74ch] text-[15.5px] leading-relaxed text-[#FFFFFF]/90 sm:text-[16.5px] xl:text-[1.08rem]">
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
              className="flex w-full flex-col justify-between rounded-2xl p-5 text-[#FFFFFF] sm:p-6 lg:p-[clamp(1.1rem,2.1dvh,1.65rem)]"
            >
              <div>
                <p className="font-caveat text-xl font-normal tracking-wide text-[#FEF309] sm:text-[1.35rem]">
                  Candidate Profile
                </p>
                <h2
                  data-cursor="text"
                  data-glass-ripple="none"
                  className="mt-0.5 font-caveat text-3xl font-normal tracking-wide text-[#FEF309] sm:text-[2.2rem]"
                >
                  {PROFILE.name}
                </h2>

                <dl className="mt-4 space-y-3 border-t border-white/25 pt-4 text-[15.5px] sm:mt-5 sm:space-y-3.5 sm:pt-4 sm:text-base lg:mt-[clamp(0.7rem,1.5dvh,1.25rem)] lg:space-y-[clamp(0.45rem,1dvh,0.85rem)] lg:pt-[clamp(0.7rem,1.4dvh,1.15rem)]">
                  <div>
                    <dt className="text-[13.5px] text-[#FFFFFF]/84 sm:text-sm">Department</dt>
                    <dd className="mt-0.5 font-medium text-[#FFFFFF]">
                      Artificial Intelligence &amp; Data Science
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[13.5px] text-[#FFFFFF]/84 sm:text-sm">College</dt>
                    <dd className="mt-0.5 font-medium text-[#FFFFFF]">
                      {PROFILE.college}
                    </dd>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div className="min-w-0">
                      <dt className="text-[13.5px] text-[#FFFFFF]/84 sm:text-sm">Year</dt>
                      <dd className="mt-0.5 flex min-h-[28px] items-center font-semibold text-[#C8FF00]">
                        {PROFILE.yearLabel}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[13.5px] text-[#FFFFFF]/84 sm:text-sm">Location</dt>
                      <dd className="mt-0.5 flex min-h-[28px] items-center gap-1.5 font-medium text-[#FFFFFF]">
                        <Reference3DIcon name="map-pin" surface="dark" tone="silver" className="h-5 w-5 shrink-0" />
                        <span className="truncate">{PROFILE.location}</span>
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            </GlassCard>
            </TiltCard>
          </motion.div>
        </div>

        {/* 4-Column Academic & Credential Summary Boxes */}
        <SectionReveal className="below-fold-defer">
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-white/25 pt-5 sm:mt-7 sm:grid-cols-2 sm:gap-5 sm:pt-6 lg:mt-[clamp(0.85rem,2.2dvh,1.9rem)] lg:grid-cols-4 lg:gap-5 lg:pt-[clamp(0.8rem,1.9dvh,1.6rem)]">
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
                className="glass-surface glass-interactive flex h-full flex-col justify-start rounded-2xl p-4 sm:p-5 lg:p-[clamp(0.95rem,1.7dvh,1.35rem)]"
              >
                <div className="font-road-rage text-[2.2rem] font-normal leading-none tracking-wide text-[#FF3B30] tabular-nums sm:text-[2.45rem] lg:text-[2.3rem] xl:text-[2.6rem]">
                  <AnimatedCounter value={metric.value} />
                </div>
                <div className="mt-2 font-kalam text-base font-bold leading-snug text-[#FFFFFF] sm:text-[17px]">
                  {metric.label}
                </div>
                <p className="mt-1.5 font-kalam text-sm leading-snug text-[#FFFFFF]/85 sm:text-[14.5px]">
                  {metric.context}
                </p>
              </TiltCard>
            </motion.div>
          ))}
        </div>
        </SectionReveal>

        <div className="below-fold-defer mt-5 grid grid-cols-1 gap-4 sm:mt-6 sm:gap-5 md:grid-cols-2 lg:mt-[clamp(0.75rem,1.8dvh,1.45rem)]">
          <p className="nav-hint-glass relative flex h-full w-full items-center justify-center rounded-xl px-4 py-2.5 text-center text-sm leading-relaxed text-[#FFFFFF] sm:px-5 sm:py-3 lg:py-[clamp(0.6rem,1.2dvh,0.9rem)] sm:text-[14.5px]">
            <span aria-hidden="true" className="nav-hint-sweep" />
            <span className="relative z-10">
              Use <span className="nav-hint-menu">Menu</span> (top right) to navigate sections.
            </span>
          </p>

          <p className="nav-hint-glass relative flex h-full w-full items-center justify-center rounded-xl px-4 py-2.5 text-center text-sm leading-relaxed text-[#FFFFFF] sm:px-5 sm:py-3 lg:py-[clamp(0.6rem,1.2dvh,0.9rem)] sm:text-[14.5px]">
            <span aria-hidden="true" className="nav-hint-sweep" />
            <span className="relative z-10">
              Use <span className="nav-hint-menu">App Logo</span> (top left) for Profile Highlight.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
