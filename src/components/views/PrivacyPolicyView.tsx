import { motion } from 'motion/react';
import { PROFILE } from '../../data/projects';
import { requestOpenCookiePreferences } from '../../lib/consent';
import { FeatureId } from '../../types/portfolio';
import { GlassCard } from '../GlassCard';

interface PrivacyPolicyViewProps {
  onNavigateFeature: (feature: FeatureId) => void;
}

export function PrivacyPolicyView({ onNavigateFeature }: PrivacyPolicyViewProps) {
  return (
    <section className="mx-auto flex w-full max-w-[96%] flex-1 flex-col overflow-x-clip px-3 py-5 sm:max-w-[94%] sm:px-5 sm:py-7 lg:max-w-[90%] lg:px-6 lg:py-8 xl:max-w-[min(88%,1520px)]">
      <div className="shrink-0 border-b border-white/25 pb-4 sm:pb-5">
        <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
          Legal · Privacy Policy
        </p>
        <h1 className="mt-1.5 font-road-rage text-[2.4rem] font-normal leading-[1.06] tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.4rem]">
          Privacy Policy
        </h1>
        <p className="mt-1.5 font-kalam text-[15px] text-[#FFFFFF]/85 sm:text-[17px]">
          Effective Date: November 26, 2026 · Owner: {PROFILE.name} ({PROFILE.location})
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 space-y-6 sm:mt-8"
      >
        <GlassCard strong accent="pink" className="rounded-2xl p-6 sm:p-8 lg:p-10">
          <div className="space-y-7 font-kalam text-base leading-relaxed text-[#FFFFFF] sm:text-[17px]">
            <section>
              <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                1. Overview &amp; Scope
              </h2>
              <p className="mt-2 text-[#FFFFFF]/85">
                This Privacy Policy explains how personal and technical data is handled when you browse the portfolio website of {PROFILE.name}, explore the Resume or Portfolio sections, use direct contact links, or interact with Luna🌜.
              </p>
            </section>

            <section className="border-t border-white/25 pt-6">
              <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                2. Contact Form, Scheduling &amp; Direct Channels
              </h2>
              <p className="mt-2 text-[#FFFFFF]/85">
                The{' '}
                <button
                  type="button"
                  data-sfx="custom"
                  onClick={() => onNavigateFeature('contact')}
                  className="underline decoration-[#EC4186]/80 underline-offset-4 text-[#C8FF00] hover:text-white cursor-pointer"
                >
                  Contact page
                </button>{' '}
                provides direct communication channels (Email via{' '}
                <span className="text-white">{PROFILE.email}</span>, Mobile/WhatsApp, Google Maps location, LinkedIn, and GitHub), a{' '}
                <strong className="text-white">Message to Sabari</strong> form (which collects only your Company Name, Email Address, and Message and submits them via Web3Forms to deliver your inquiry to Sabarivasan G), and a{' '}
                <strong className="text-white">Book a Meeting</strong> option powered by Calendly for scheduling video meetings.
              </p>
            </section>

            <section className="border-t border-white/25 pt-6">
              <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                3. Luna🌜 &amp; Groq Data Processing
              </h2>
              <ul className="mt-2 space-y-2.5 text-[#FFFFFF]/85">
                <li>
                  <strong className="text-white">Dynamic Live Analysis:</strong> Every question—including suggested FAQ prompts and custom messages—analyzes the current live website content via our backend endpoint (<code className="text-[#C8FF00]">/api/chat</code>) to generate a real-time reasoned response without relying on cached answers.
                </li>
                <li>
                  <strong className="text-white">Custom Chat Prompts:</strong> When you send a custom message in Luna🌜, your active conversation messages are transmitted securely over HTTPS to our backend endpoint (<code className="text-[#C8FF00]">/api/chat</code>), which forwards the prompt to the Groq API using server-side credentials.
                </li>
                <li>
                  <strong className="text-white">No Persistent Chat Database:</strong> Conversation history stays only in your browser&apos;s temporary memory for the active session and is erased when you click Clear Chat or reload the page. Temporary server IP rate-limit counters are held briefly in memory solely for automated spam and abuse protection.
                </li>
                <li>
                  <strong className="text-white">Avoid Sensitive Data:</strong> Please do not enter passwords, financial numbers, or confidential personal information into chat prompts.
                </li>
              </ul>
            </section>

            <section className="border-t border-white/25 pt-6">
              <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                4. Cookies, Consent &amp; Analytics
              </h2>
              <p className="mt-2 text-[#FFFFFF]/85">
                We store your essential cookie consent choice locally in browser storage (<code className="text-[#C8FF00]">localStorage</code>) so your Accept/Reject/Preferences selection is respected across visits. Non-essential analytics scripts remain completely disabled unless you explicitly opt in via the cookie banner or{' '}
                <button
                  type="button"
                  data-sfx="custom"
                  onClick={requestOpenCookiePreferences}
                  className="underline decoration-[#EC4186]/80 underline-offset-4 text-[#C8FF00] hover:text-white cursor-pointer"
                >
                  Cookie Preferences
                </button>
                . Browser Global Privacy Control (GPC) and Do Not Track signals are automatically honored.
              </p>
            </section>

            <section className="border-t border-white/25 pt-6">
              <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                5. External Services &amp; Typography
              </h2>
              <p className="mt-2 text-[#FFFFFF]/85">
                Fonts are loaded via Google Fonts, contact form submissions are delivered through Web3Forms, meeting bookings are scheduled via Calendly, and outbound links may lead to third-party sites such as LinkedIn, GitHub, WhatsApp Web, or Google Maps. We have no control over third-party privacy practices once you submit externally or leave this domain.
              </p>
            </section>

            <section className="border-t border-white/25 pt-6">
              <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                6. Questions or Removal Requests
              </h2>
              <p className="mt-2 text-[#FFFFFF]/85">
                For any privacy inquiry, contact {PROFILE.name} directly at{' '}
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
