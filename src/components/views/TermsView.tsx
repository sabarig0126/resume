import { motion } from 'motion/react';
import { PROFILE } from '../../data/projects';
import { FeatureId } from '../../types/portfolio';
import { GlassCard } from '../GlassCard';

interface TermsViewProps {
  onNavigateFeature: (feature: FeatureId) => void;
}

export function TermsView({ onNavigateFeature }: TermsViewProps) {
  return (
    <section className="mx-auto flex w-full max-w-[96%] flex-1 flex-col overflow-x-clip px-3 py-5 sm:max-w-[94%] sm:px-5 sm:py-7 lg:max-w-[90%] lg:px-6 lg:py-8 xl:max-w-[min(88%,1520px)]">
      <div className="shrink-0 border-b border-white/25 pb-4 sm:pb-5">
        <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
          Legal · Terms &amp; Conditions
        </p>
        <h1 className="mt-1.5 font-road-rage text-[2.4rem] font-normal leading-[1.06] tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.4rem]">
          Terms &amp; Conditions
        </h1>
        <p className="mt-1.5 font-kalam text-[15px] text-[#FFFFFF]/85 sm:text-[17px]">
          Effective Date: November 26, 2026 · Portfolio of {PROFILE.name}
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 space-y-6 sm:mt-8"
      >
        <GlassCard strong accent="lime" className="rounded-2xl p-6 sm:p-8 lg:p-10">
          <div className="space-y-7 font-kalam text-base leading-relaxed text-[#FFFFFF] sm:text-[17px]">
            <section>
              <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                1. Acceptance of Terms
              </h2>
              <p className="mt-2 text-[#FFFFFF]/85">
                By accessing or using this portfolio website, you agree to comply with these Terms &amp; Conditions and applicable laws. If you do not agree, please discontinue use of the site.
              </p>
            </section>

            <section className="border-t border-white/25 pt-6">
              <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                2. Intellectual Property &amp; Portfolio Content
              </h2>
              <p className="mt-2 text-[#FFFFFF]/85">
                All original portfolio copy, layout design, branding assets, resume documents, and presentation materials displayed on this website belong to {PROFILE.name} unless attributed to third-party educational or certification organizations (such as NPTEL, IIT Madras, E-Cell IIT Bombay, IBM, MathWorks, Infosys Springboard, MongoDB, Simplilearn SkillUP, Tech Mahindra Foundation, TEDxSRIT, or CraffixWeb Technologies). Portfolio materials and resume details presented on this site may be reviewed solely for legitimate academic, internship, or recruitment evaluation.
              </p>
            </section>

            <section className="border-t border-white/25 pt-6">
              <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                3. Use of Sabari&rsquo;s Luna (Luna🌜)
              </h2>
              <ul className="mt-2 space-y-2.5 text-[#FFFFFF]/85">
                <li>
                  <strong className="text-white">Informational Purpose:</strong> Luna🌜 is provided to help visitors explore Sabari&apos;s academic profile and ask general technical questions. While answers are grounded in verified portfolio details, generated responses may occasionally be incomplete.
                </li>
                <li>
                  <strong className="text-white">Acceptable Conduct:</strong> Automated scraping, spam flooding, prompt injection abuse, or attempts to bypass server rate limits on <code className="text-[#C8FF00]">/api/chat</code> are prohibited and may be blocked automatically.
                </li>
              </ul>
            </section>

            <section className="border-t border-white/25 pt-6">
              <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                4. External Links &amp; Disclaimer
              </h2>
              <p className="mt-2 text-[#FFFFFF]/85">
                This site is provided on an &ldquo;as is&rdquo; basis without warranties of uninterrupted availability. Outbound links to LinkedIn, GitHub, Calendly, WhatsApp, Google Maps, or live project demos open external third-party platforms whose terms apply independently.
              </p>
            </section>

            <section className="border-t border-white/25 pt-6">
              <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                5. Privacy &amp; Contact
              </h2>
              <p className="mt-2 text-[#FFFFFF]/85">
                Your use of this website is also governed by our{' '}
                <button
                  type="button"
                  data-sfx="custom"
                  onClick={() => onNavigateFeature('privacy')}
                  className="underline decoration-[#EC4186]/80 underline-offset-4 text-[#C8FF00] hover:text-white cursor-pointer"
                >
                  Privacy Policy
                </button>
                . Questions regarding these terms may be sent to{' '}
                <span className="text-[#C8FF00]">{PROFILE.email}</span>
                .
              </p>
            </section>
          </div>
        </GlassCard>
      </motion.div>
    </section>
  );
}
