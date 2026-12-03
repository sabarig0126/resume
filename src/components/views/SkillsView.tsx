import { motion } from 'motion/react';
import {
  HOBBIES,
  SOFT_SKILLS,
  STRENGTHS,
  TECHNICAL_SKILLS,
} from '../../data/projects';
import { AnimatedCounter } from '../AnimatedCounter';
import { GlassCard } from '../GlassCard';
import { TiltCard } from '../TiltCard';

export function SkillsView() {
  return (
    <section className="mx-auto flex w-full max-w-[96%] flex-1 flex-col justify-between overflow-x-clip px-3 py-5 sm:max-w-[94%] sm:px-5 sm:py-7 lg:max-w-[90%] lg:px-6 lg:py-8 xl:max-w-[min(88%,1520px)]">
      <div className="shrink-0 border-b border-white/25 pb-4 sm:pb-5">
        <div>
          <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
            03 · Skills, Strengths &amp; Hobbies
          </p>
          <h1 className="mt-1.5 font-road-rage text-[2.4rem] font-normal leading-[1.06] tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.4rem] [text-wrap:balance]">
            Technical skills, soft skills, strengths, and hobbies
          </h1>
        </div>
      </div>

      <div className="mt-7 sm:mt-9">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-road-rage text-[1.85rem] font-normal tracking-wide text-[#FF3B30] sm:text-[2.2rem]">
            Technical Skills
          </h2>
          <span className="font-kalam text-sm text-[#FFFFFF]/85 tabular-nums sm:text-[15px]">
            <AnimatedCounter value={TECHNICAL_SKILLS.length} /> Categories
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {TECHNICAL_SKILLS.map((group, idx) => (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.09,
                delay: idx * 0.012,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="h-full"
            >
              <TiltCard
                maxTiltDeg={4.5}
                glowColor={idx % 2 === 0 ? 'pink' : 'lime'}
                className="glass-surface glass-interactive flex h-full flex-col justify-start rounded-2xl p-6 sm:p-7"
              >
                <div className="flex items-baseline justify-between gap-2 border-b border-white/25 pb-3.5">
                  <h3 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-[1.65rem]">
                    {group.category}
                  </h3>
                  <span className="font-kalam text-sm font-bold text-[#EC4186] tabular-nums sm:text-[15px]">
                    <AnimatedCounter value={group.items.length} padZero={2} />
                  </span>
                </div>
                <ul className="mt-5 flex-1 space-y-3 font-kalam text-base font-normal text-[#FFFFFF] sm:text-[17px]">
                  {group.items.map((skill) => (
                    <li key={skill} className="flex items-baseline gap-2.5">
                      <span aria-hidden="true" className="text-[#EC4186]">
                        —
                      </span>
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="below-fold-defer mt-8 border-t border-white/25 pt-7 sm:mt-10 sm:pt-9">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-road-rage text-[1.85rem] font-normal tracking-wide text-[#FF3B30] sm:text-[2.2rem]">
            Professional &amp; Soft Skills
          </h2>
          <span className="font-kalam text-sm text-[#FFFFFF]/85 tabular-nums sm:text-[15px]">
            <AnimatedCounter value={SOFT_SKILLS.length} /> Core Competencies
          </span>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.08,
            delay: 0.02,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="mt-4 sm:mt-5"
        >
          <GlassCard
            interactive
            accent="lime"
            className="rounded-2xl p-5 sm:p-7"
          >
            <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-4 lg:grid-cols-4">
              {SOFT_SKILLS.map((skill, idx) => (
                <li
                  key={skill}
                  className="flex items-baseline gap-3 font-kalam text-base font-normal text-[#FFFFFF] sm:text-[17px]"
                >
                  <span className="w-6 shrink-0 font-kalam text-sm font-bold text-[#C8FF00] tabular-nums sm:text-[15px]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </GlassCard>
        </motion.div>
      </div>

      <div className="below-fold-defer mt-8 grid grid-cols-1 gap-5 border-t border-white/25 pt-7 sm:mt-10 sm:gap-8 sm:pt-9 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.02, margin: '140px 0px' }}
          transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
          className="h-full"
        >
          <TiltCard
            maxTiltDeg={3}
            glowColor="pink"
            className="glass-surface glass-interactive glass-accent-pink flex h-full flex-col justify-start rounded-2xl p-6 sm:p-8 lg:p-9"
          >
            <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-[2rem]">
              My Strengths
            </h2>
            <ul className="mt-5 grid grid-cols-1 gap-3.5 font-kalam text-base text-[#FFFFFF]/90 sm:grid-cols-2 sm:text-[17px]">
              {STRENGTHS.map((item) => (
                <li key={item} className="flex items-baseline gap-2.5">
                  <span aria-hidden="true" className="text-[#EC4186]">
                    —
                  </span>
                  <span className="text-[#FFFFFF]">{item}</span>
                </li>
              ))}
            </ul>
          </TiltCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.02, margin: '140px 0px' }}
          transition={{ duration: 0.09, delay: 0.02, ease: [0.16, 1, 0.3, 1] }}
          className="h-full"
        >
          <TiltCard
            maxTiltDeg={3}
            glowColor="lime"
            className="glass-surface glass-interactive glass-accent-lime flex h-full flex-col justify-start rounded-2xl p-6 sm:p-8 lg:p-9"
          >
            <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-[2rem]">
              My Hobbies
            </h2>
            <ul className="mt-5 grid grid-cols-1 gap-3.5 font-kalam text-base text-[#FFFFFF]/90 sm:grid-cols-2 sm:text-[17px]">
              {HOBBIES.map((item) => (
                <li key={item} className="flex items-baseline gap-2.5">
                  <span aria-hidden="true" className="text-[#EC4186]">
                    —
                  </span>
                  <span className="text-[#FFFFFF]">{item}</span>
                </li>
              ))}
            </ul>
          </TiltCard>
        </motion.div>
      </div>
    </section>
  );
}
