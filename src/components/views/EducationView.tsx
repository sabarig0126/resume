import { motion } from 'motion/react';
import {
  ACADEMIC_SUBJECTS,
  AREAS_OF_INTEREST,
  PROFILE,
} from '../../data/projects';
import { AnimatedCounter } from '../AnimatedCounter';
import { GlassCard } from '../GlassCard';
import { Reference3DIcon } from '../Reference3DIcon';
import { SectionReveal } from '../SectionReveal';
import { TiltCard } from '../TiltCard';

export function EducationView() {
  return (
    <section className="mx-auto flex w-full max-w-[96%] flex-1 flex-col justify-between overflow-x-clip px-3 py-5 sm:max-w-[94%] sm:px-5 sm:py-7 lg:max-w-[90%] lg:px-6 lg:py-8 xl:max-w-[min(88%,1520px)]">
      <div className="shrink-0 border-b border-white/25 pb-4 sm:pb-5">
        <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
          05 · Academic Background &amp; Core Coursework
        </p>
        <h1 className="mt-1.5 font-road-rage text-[2.4rem] font-normal leading-[1.06] tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.4rem] [text-wrap:balance]">
          Undergraduate degree progress, academic record, and core AI/DS foundations
        </h1>
      </div>

      {/* Undergraduate & School Education */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:mt-8 sm:gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
          className="h-full"
        >
          <TiltCard
            maxTiltDeg={3}
            glowColor="pink"
            className="glass-surface-strong glass-interactive glass-accent-pink flex h-full flex-col justify-between rounded-2xl p-6 text-[#FFFFFF] sm:p-8 lg:p-9"
          >
            <div>
              <div className="flex min-h-[2.25rem] items-center justify-between gap-3">
                <p className="font-caveat text-xl font-normal tracking-wide text-[#FEF309] sm:text-[1.35rem]">
                  Undergraduate Degree
                </p>
                <Reference3DIcon
                  name="notebook"
                  surface="dark"
                  tone="silver"
                  className="h-8 w-8 shrink-0 sm:h-9 sm:w-9"
                />
              </div>
              <h2 className="mt-2.5 font-road-rage text-[2.1rem] font-normal leading-tight tracking-wide text-[#FF3B30] sm:text-[2.4rem]">
                {PROFILE.degree}
              </h2>
              <p className="mt-2.5 font-kalam text-base text-[#FFFFFF]/90 sm:text-[17px]">{PROFILE.college}</p>
            </div>
            <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-white/25 pt-6 text-[15.5px] sm:text-base">
              <div>
                <dt className="text-[13.5px] text-[#FFFFFF]/84 sm:text-sm">Current Year</dt>
                <dd className="mt-1 font-bold text-[#C8FF00]">
                  {PROFILE.yearLabel}
                </dd>
              </div>
              <div>
                <dt className="text-[13.5px] text-[#FFFFFF]/84 sm:text-sm">Academic Year</dt>
                <dd className="mt-1 font-kalam font-bold text-[#FFFFFF] tabular-nums">
                  {PROFILE.academicYear}
                </dd>
              </div>
            </dl>
          </TiltCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.09, delay: 0.02, ease: [0.16, 1, 0.3, 1] }}
          className="h-full"
        >
          <TiltCard
            maxTiltDeg={3}
            glowColor="lime"
            className="glass-surface glass-interactive glass-accent-lime flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8 lg:p-9"
          >
            <p className="flex min-h-[2.25rem] items-center font-caveat text-xl font-normal tracking-wide text-[#FEF309] sm:text-[1.35rem]">
              Secondary &amp; Higher Secondary Record
            </p>
            <div className="mt-5 space-y-6">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-[1.75rem]">
                    Higher Secondary (HSC)
                  </h2>
                  <span className="font-kalam text-xl font-bold text-[#C8FF00] tabular-nums sm:text-2xl">
                    <AnimatedCounter value={85.5} decimals={1} suffix="%" />
                  </span>
                </div>
                <p className="mt-1.5 font-kalam text-base text-[#FFFFFF]/90 sm:text-[16.5px]">
                  Thanappa Gounder Matric Higher Secondary School, Dharmapuri
                </p>
              </div>

              <div className="border-t border-white/25 pt-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-[1.75rem]">
                    SSLC
                  </h2>
                  <span className="font-kalam text-xl font-bold text-[#C8FF00] tabular-nums sm:text-2xl">
                    <AnimatedCounter value={81} suffix="%" />
                  </span>
                </div>
                <p className="mt-1.5 font-kalam text-base text-[#FFFFFF]/90 sm:text-[16.5px]">
                  Thanappa Gounder Matric Higher Secondary School, Dharmapuri
                </p>
              </div>
            </div>
          </TiltCard>
        </motion.div>
      </div>

      {/* Areas of Interest & Academic Learning */}
      <SectionReveal className="below-fold-defer">
      <div className="mt-8 grid flex-1 grid-cols-1 gap-8 border-t border-white/25 pt-8 sm:mt-10 sm:gap-10 sm:pt-10 lg:grid-cols-12 lg:items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.02, margin: '140px 0px' }}
          transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:col-span-6"
        >
          <h2 className="font-road-rage text-[1.85rem] font-normal tracking-wide text-[#FF3B30] sm:text-[2.2rem]">
            Areas of Interest
          </h2>
          <div className="mt-5 grid flex-1 grid-cols-1 divide-y divide-white/25 border-y border-white/25 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="flex flex-col justify-between divide-y divide-white/25 sm:pr-6">
              {AREAS_OF_INTEREST.slice(0, 4).map((area) => (
                <div
                  key={area.number}
                  className="flex flex-1 items-baseline gap-3 py-3.5 font-kalam text-[15.5px] sm:py-4 sm:text-base"
                >
                  <span className="w-6 shrink-0 font-kalam text-sm font-bold text-[#EC4186] tabular-nums sm:text-[15px]">
                    {area.number}
                  </span>
                  <span className="font-normal text-[#FFFFFF]">
                    {area.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex flex-col justify-between divide-y divide-white/25 sm:pl-6">
              {AREAS_OF_INTEREST.slice(4, 8).map((area) => (
                <div
                  key={area.number}
                  className="flex flex-1 items-baseline gap-3 py-3.5 font-kalam text-[15.5px] sm:py-4 sm:text-base"
                >
                  <span className="w-6 shrink-0 font-kalam text-sm font-bold text-[#EC4186] tabular-nums sm:text-[15px]">
                    {area.number}
                  </span>
                  <span className="font-normal text-[#FFFFFF]">
                    {area.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.02, margin: '140px 0px' }}
          transition={{ duration: 0.09, delay: 0.02, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between lg:col-span-6"
        >
          <div>
            <h2 className="font-road-rage text-[1.85rem] font-normal tracking-wide text-[#FF3B30] sm:text-[2.2rem]">
              Academic Learning
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3.5 border-y border-white/25 py-5 sm:grid-cols-2 sm:py-6">
              {ACADEMIC_SUBJECTS.map((subject) => (
                <div
                  key={subject}
                  className="flex items-baseline gap-2.5 text-[15.5px] font-medium text-[#FFFFFF]/90 sm:text-base"
                >
                  <span aria-hidden="true" className="text-[#EC4186]">
                    ·
                  </span>
                  <span className="text-[#FFFFFF]">{subject}</span>
                </div>
              ))}
            </div>
          </div>

          <GlassCard interactive accent="pink" className="mt-6 rounded-xl p-5 sm:p-6">
            <p className="font-caveat text-xl font-normal tracking-wide text-[#FEF309] sm:text-[1.35rem]">
              Learning Goal
            </p>
            <p className="mt-1.5 font-kalam text-base leading-relaxed text-[#FFFFFF]/90 sm:text-[17px]">
              {PROFILE.learningGoal}
            </p>
          </GlassCard>
        </motion.div>
      </div>
      </SectionReveal>
    </section>
  );
}
