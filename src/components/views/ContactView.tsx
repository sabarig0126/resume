import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  GitHubOctoIcon,
  LinkedInModernIcon,
  MailEnvelopeIcon,
  PhoneSignalIcon,
} from '../NextGenIcons';
import { PROFILE } from '../../data/projects';
import { GlassCard } from '../GlassCard';
import { Reference3DIcon } from '../Reference3DIcon';

function detectMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const isMobileUA =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  const hasCoarsePrimaryPointer = window.matchMedia(
    '(hover: none) and (pointer: coarse)'
  ).matches;
  return isMobileUA || hasCoarsePrimaryPointer;
}

export function ContactView() {
  const dragStartRef = useRef<{ x: number; y: number; hadSelection: string } | null>(null);
  const [isMobileDevice, setIsMobileDevice] = useState<boolean>(detectMobileDevice);

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: none) and (pointer: coarse)');
    const syncDeviceType = () => setIsMobileDevice(detectMobileDevice());
    syncDeviceType();
    pointerQuery.addEventListener('change', syncDeviceType);
    return () => pointerQuery.removeEventListener('change', syncDeviceType);
  }, []);

  const mobileDigits = PROFILE.mobile.replace(/\D/g, '');
  const whatsappNumber = mobileDigits.length === 10 ? `91${mobileDigits}` : mobileDigits;
  const phoneHref = isMobileDevice
    ? `tel:${PROFILE.mobile}`
    : `https://web.whatsapp.com/send?phone=${whatsappNumber}`;

  return (
    <section className="mx-auto flex w-full max-w-none flex-1 flex-col overflow-x-clip px-3 py-4 sm:px-4 sm:py-6 md:py-6 lg:max-w-[97%] lg:px-4">
      <div className="shrink-0 border-b border-white/25 pb-3.5 sm:pb-5">
        <p className="font-kalam text-xs text-[#C8FF00] tabular-nums">
          09 · Contact &amp; Networking
        </p>
        <h1 className="mt-1.5 font-road-rage text-[2.2rem] font-normal leading-[1.06] tracking-[0.02em] text-[#FF3B30] sm:text-5xl lg:text-[3.1rem]">
          Connect with {PROFILE.name}
        </h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
        className="mt-4 flex flex-1 flex-col sm:mt-6"
      >
        <GlassCard
          strong
          accent="pink"
          className="flex flex-1 flex-col justify-between rounded-2xl p-4 sm:p-6 lg:p-7"
        >
          <div className="shrink-0 border-b border-white/25 pb-3.5 sm:pb-5">
            <h2 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-3xl lg:text-4xl">
              Direct Channels
            </h2>
            <p className="mt-1.5 max-w-2xl font-kalam text-[15px] leading-relaxed text-[#FFFFFF]/88 sm:text-base lg:text-lg">
              Direct contact details for academic and technical communication.
            </p>
          </div>

          <dl className="mt-4 grid flex-1 grid-cols-1 gap-3.5 text-sm sm:mt-5 sm:grid-cols-2 sm:gap-4 lg:gap-5">
            <div className="glass-surface glass-interactive flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-5 lg:p-6">
              <dt className="flex items-center gap-2.5 font-kalam text-sm text-[#FFFFFF]/85 sm:text-base">
                <MailEnvelopeIcon surface="dark" tone="silver" className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" />
                <span>Email</span>
              </dt>
              <dd className="mt-3 sm:mt-4">
                <a
                  href={`mailto:${PROFILE.email}`}
                  draggable={false}
                  onMouseDown={(e) => {
                    dragStartRef.current = {
                      x: e.clientX,
                      y: e.clientY,
                      hadSelection: window.getSelection()?.toString() ?? '',
                    };
                  }}
                  onClick={(e) => {
                    const start = dragStartRef.current;
                    dragStartRef.current = null;
                    if (!start) return;
                    const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y) > 4;
                    const currentSelection = window.getSelection()?.toString() ?? '';
                    if (moved || (currentSelection.length > 0 && currentSelection !== start.hadSelection)) {
                      e.preventDefault();
                    }
                  }}
                  className="inline-flex min-h-[44px] max-w-full items-center justify-center rounded-xl border border-white/40 bg-white/18 px-3.5 py-2 break-all font-kalam text-[15px] font-bold text-[#FFFFFF] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.45),0_8px_20px_-6px_rgba(8,28,29,0.48)] transition-all duration-150 ease-out hover:scale-[0.98] hover:border-[#C8FF00] hover:bg-[#C8FF00]/20 hover:text-[#C8FF00] active:scale-95 motion-reduce:hover:scale-100 motion-reduce:active:scale-100 select-text [-webkit-user-drag:none] [-webkit-touch-callout:default] sm:px-5 sm:text-base lg:text-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  {PROFILE.email}
                </a>
              </dd>
            </div>

            <div className="glass-surface glass-interactive flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-5 lg:p-6">
              <dt className="flex items-center gap-2.5 font-kalam text-sm text-[#FFFFFF]/85 sm:text-base">
                <PhoneSignalIcon surface="dark" tone="silver" className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" />
                <span>Mobile</span>
              </dt>
              <dd className="mt-3 sm:mt-4">
                <a
                  href={phoneHref}
                  target={isMobileDevice ? undefined : '_blank'}
                  rel={isMobileDevice ? undefined : 'noopener noreferrer'}
                  className="inline-flex min-h-[44px] max-w-full items-center justify-center rounded-xl border border-white/40 bg-white/18 px-3.5 py-2 font-kalam text-[15px] font-bold text-[#FFFFFF] tabular-nums shadow-[inset_0_1.5px_0_rgba(255,255,255,0.45),0_8px_20px_-6px_rgba(8,28,29,0.48)] transition-all duration-150 ease-out hover:scale-[0.98] hover:border-[#C8FF00] hover:bg-[#C8FF00]/20 hover:text-[#C8FF00] active:scale-95 motion-reduce:hover:scale-100 motion-reduce:active:scale-100 sm:px-5 sm:text-base lg:text-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  {PROFILE.mobile}
                </a>
              </dd>
            </div>

            <div className="glass-surface glass-interactive flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-5 lg:p-6">
              <dt className="flex items-center gap-2.5 font-kalam text-sm text-[#FFFFFF]/85 sm:text-base">
                <Reference3DIcon name="map-pin" surface="dark" tone="silver" className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" />
                <span>Location</span>
              </dt>
              <dd className="mt-3 sm:mt-4">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PROFILE.location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] max-w-full items-center justify-center rounded-xl border border-white/40 bg-white/18 px-3.5 py-2 font-kalam text-[15px] font-bold text-[#FFFFFF] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.45),0_8px_20px_-6px_rgba(8,28,29,0.48)] transition-all duration-150 ease-out hover:scale-[0.98] hover:border-[#C8FF00] hover:bg-[#C8FF00]/20 hover:text-[#C8FF00] active:scale-95 motion-reduce:hover:scale-100 motion-reduce:active:scale-100 sm:px-5 sm:text-base lg:text-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  {PROFILE.location}
                </a>
              </dd>
            </div>

            <div className="glass-surface glass-interactive flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-5 lg:p-6">
              <dt className="flex items-center gap-2.5 font-kalam text-sm text-[#FFFFFF]/85 sm:text-base">
                <LinkedInModernIcon surface="dark" tone="silver" className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" aria-hidden="true" />
                <span>LinkedIn</span>
              </dt>
              <dd className="mt-3 sm:mt-4">
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] max-w-full items-center justify-center rounded-xl border border-white/40 bg-white/18 px-3.5 py-2 font-kalam text-[15px] font-bold text-[#FFFFFF] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.45),0_8px_20px_-6px_rgba(8,28,29,0.48)] transition-all duration-150 ease-out hover:scale-[0.98] hover:border-[#C8FF00] hover:bg-[#C8FF00]/20 hover:text-[#C8FF00] active:scale-95 motion-reduce:hover:scale-100 motion-reduce:active:scale-100 sm:px-5 sm:text-base lg:text-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  Sabarivasan
                </a>
              </dd>
            </div>
            <div className="group/github-card glass-surface glass-interactive relative flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-5 lg:p-6">
              <dt className="flex items-center gap-2.5 font-kalam text-sm text-[#FFFFFF]/85 sm:text-base">
                <GitHubOctoIcon surface="dark" tone="silver" className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" aria-hidden="true" />
                <span>GitHub</span>
              </dt>
              <dd className="mt-3 sm:mt-4">
                <a
                  href="https://github.com/sabarig0126"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-w-full cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186] after:absolute after:inset-0 after:rounded-2xl"
                >
                  <span className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/40 bg-white/18 px-3.5 py-2 font-kalam text-[15px] font-bold text-[#FFFFFF] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.45),0_8px_20px_-6px_rgba(8,28,29,0.48)] transition-all duration-150 ease-out group-hover/github-card:scale-[0.98] group-hover/github-card:border-[#C8FF00] group-hover/github-card:bg-[#C8FF00]/20 group-hover/github-card:text-[#C8FF00] group-active/github-card:scale-95 motion-reduce:group-hover/github-card:scale-100 motion-reduce:group-active/github-card:scale-100 sm:px-5 sm:text-base lg:text-lg">
                    GitHub
                  </span>
                </a>
              </dd>
            </div>
          </dl>
        </GlassCard>
      </motion.div>
    </section>
  );
}
