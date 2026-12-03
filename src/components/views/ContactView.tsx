import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRightIcon,
  GitHubOctoIcon,
  LinkedInModernIcon,
  MailEnvelopeIcon,
  PhoneSignalIcon,
} from '../NextGenIcons';
import { PROFILE } from '../../data/projects';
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
    <section className="mx-auto flex w-full max-w-[96%] flex-1 flex-col overflow-x-clip px-3 py-5 sm:max-w-[94%] sm:px-5 sm:py-7 lg:max-w-[90%] lg:px-6 lg:py-8 xl:max-w-[min(88%,1520px)]">
      <div className="shrink-0 border-b border-white/25 pb-4 sm:pb-5">
        <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
          09 · Contact &amp; Networking
        </p>
        <h1 className="mt-1.5 font-road-rage text-[2.4rem] font-normal leading-[1.06] tracking-[0.02em] text-[#FF3B30] sm:text-5xl lg:text-[3.4rem]">
          Connect with {PROFILE.name}
        </h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 flex flex-1 flex-col sm:mt-7"
      >
        {/* Solid Editorial + Neon Tech Direct Channels Panel */}
        <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-[#1B3B3E] bg-[#061415] p-5 shadow-[0_24px_64px_-22px_rgba(0,0,0,0.82)] sm:p-7 lg:p-9">
          {/* Top Neon Accent Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#C8FF00] via-[#EC4186] to-[#C8FF00]/35"
          />

          {/* Editorial Header */}
          <div className="flex shrink-0 flex-col gap-2.5 border-b border-[#193638] pb-4 sm:flex-row sm:items-end sm:justify-between sm:pb-5">
            <div>
              <h2 className="font-caveat text-3xl font-normal tracking-wide text-[#FEF309] sm:text-4xl lg:text-[2.7rem]">
                Direct Channels
              </h2>
              <p className="mt-1.5 max-w-2xl font-kalam text-base leading-relaxed text-[#FFFFFF]/88 sm:text-lg">
                Direct contact details for academic and technical communication.
              </p>
            </div>
            <p className="font-kalam text-sm tracking-wider text-[#C8FF00] tabular-nums sm:pb-1 sm:text-[15px]">
              01 — 05 · Open Channels
            </p>
          </div>

          {/* Balanced 6-Column Solid Contact Card Grid */}
          <dl className="mt-5 grid flex-1 grid-cols-1 gap-4 text-sm sm:mt-6 sm:grid-cols-2 sm:gap-5 lg:grid-cols-6 lg:gap-5">
            {/* 01 · Email */}
            <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#1E3F42] bg-[#0B2022] p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#C8FF00]/65 hover:bg-[#0E2729] hover:shadow-[0_18px_40px_-18px_rgba(200,255,0,0.22)] motion-reduce:hover:translate-y-0 sm:p-6 lg:col-span-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-[0.26] bg-gradient-to-r from-[#C8FF00] to-[#C8FF00]/25 transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />

              <dt className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl border border-[#23484B] bg-[#051011] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-200 group-hover:border-[#C8FF00]/55 sm:h-14 sm:w-14">
                    <MailEnvelopeIcon
                      surface="dark"
                      tone="lime"
                      className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:scale-100 sm:h-9 sm:w-9"
                    />
                  </div>
                  <div>
                    <span className="block font-kalam text-sm font-bold tracking-wider text-[#C8FF00] tabular-nums sm:text-[15px]">
                      01 · Email
                    </span>
                    <span className="mt-0.5 block font-kalam text-[13.5px] text-[#FFFFFF]/72 sm:text-sm">
                      Direct Electronic Mail
                    </span>
                  </div>
                </div>
                <ArrowUpRightIcon
                  surface="dark"
                  tone="lime"
                  aria-hidden="true"
                  className="mt-1 h-4.5 w-4.5 shrink-0 opacity-75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                />
              </dt>

              <dd className="mt-5 border-t border-[#1A373A] pt-4">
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
                  className="flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border border-[#23484B] bg-[#061415] px-4 py-2.5 break-all font-kalam text-[17px] font-bold tracking-wide text-[#FFFFFF] transition-colors duration-150 ease-out hover:border-[#C8FF00] hover:bg-[#113134] hover:text-[#C8FF00] active:scale-[0.99] motion-reduce:active:scale-100 select-text [-webkit-user-drag:none] [-webkit-touch-callout:default] sm:px-5 sm:text-lg lg:text-[1.2rem] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00]"
                >
                  <span>{PROFILE.email}</span>
                </a>
              </dd>
            </div>

            {/* 02 · Mobile */}
            <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#1E3F42] bg-[#0B2022] p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#EC4186]/70 hover:bg-[#0E2729] hover:shadow-[0_18px_40px_-18px_rgba(236,65,134,0.24)] motion-reduce:hover:translate-y-0 sm:p-6 lg:col-span-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-[0.26] bg-gradient-to-r from-[#EC4186] to-[#EC4186]/25 transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />

              <dt className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl border border-[#23484B] bg-[#051011] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-200 group-hover:border-[#EC4186]/60 sm:h-14 sm:w-14">
                    <PhoneSignalIcon
                      surface="dark"
                      tone="pink"
                      className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:scale-100 sm:h-9 sm:w-9"
                    />
                  </div>
                  <div>
                    <span className="block font-kalam text-sm font-bold tracking-wider text-[#EC4186] tabular-nums sm:text-[15px]">
                      02 · Mobile
                    </span>
                    <span className="mt-0.5 block font-kalam text-[13.5px] text-[#FFFFFF]/72 sm:text-sm">
                      {isMobileDevice ? 'Direct Call' : 'WhatsApp Web'}
                    </span>
                  </div>
                </div>
                <ArrowUpRightIcon
                  surface="dark"
                  tone="pink"
                  aria-hidden="true"
                  className="mt-1 h-4.5 w-4.5 shrink-0 opacity-75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                />
              </dt>

              <dd className="mt-5 border-t border-[#1A373A] pt-4">
                <a
                  href={phoneHref}
                  target={isMobileDevice ? undefined : '_blank'}
                  rel={isMobileDevice ? undefined : 'noopener noreferrer'}
                  className="flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border border-[#23484B] bg-[#061415] px-4 py-2.5 font-kalam text-[17px] font-bold tracking-wider text-[#FFFFFF] tabular-nums transition-colors duration-150 ease-out hover:border-[#EC4186] hover:bg-[#152529] hover:text-[#EC4186] active:scale-[0.99] motion-reduce:active:scale-100 sm:px-5 sm:text-lg lg:text-[1.2rem] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  <span>{PROFILE.mobile}</span>
                </a>
              </dd>
            </div>

            {/* 03 · Location */}
            <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#1E3F42] bg-[#0B2022] p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#C8FF00]/65 hover:bg-[#0E2729] hover:shadow-[0_18px_40px_-18px_rgba(200,255,0,0.2)] motion-reduce:hover:translate-y-0 sm:p-6 lg:col-span-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-[0.26] bg-gradient-to-r from-[#C8FF00] to-[#C8FF00]/25 transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />

              <dt className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl border border-[#23484B] bg-[#051011] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-200 group-hover:border-[#C8FF00]/55 sm:h-14 sm:w-14">
                    <Reference3DIcon
                      name="map-pin"
                      surface="dark"
                      tone="lime"
                      className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:scale-100 sm:h-9 sm:w-9"
                    />
                  </div>
                  <div>
                    <span className="block font-kalam text-sm font-bold tracking-wider text-[#C8FF00] tabular-nums sm:text-[15px]">
                      03 · Location
                    </span>
                    <span className="mt-0.5 block font-kalam text-[13.5px] text-[#FFFFFF]/72 sm:text-sm">
                      Google Maps
                    </span>
                  </div>
                </div>
                <ArrowUpRightIcon
                  surface="dark"
                  tone="lime"
                  aria-hidden="true"
                  className="mt-1 h-4.5 w-4.5 shrink-0 opacity-75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                />
              </dt>

              <dd className="mt-5 border-t border-[#1A373A] pt-4">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PROFILE.location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border border-[#23484B] bg-[#061415] px-4 py-2.5 font-kalam text-[17px] font-bold tracking-wide text-[#FFFFFF] transition-colors duration-150 ease-out hover:border-[#C8FF00] hover:bg-[#113134] hover:text-[#C8FF00] active:scale-[0.99] motion-reduce:active:scale-100 sm:px-5 sm:text-lg lg:text-[1.15rem] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00]"
                >
                  <span>{PROFILE.location}</span>
                </a>
              </dd>
            </div>

            {/* 04 · LinkedIn */}
            <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#1E3F42] bg-[#0B2022] p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#EC4186]/70 hover:bg-[#0E2729] hover:shadow-[0_18px_40px_-18px_rgba(236,65,134,0.22)] motion-reduce:hover:translate-y-0 sm:p-6 lg:col-span-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-[0.26] bg-gradient-to-r from-[#EC4186] to-[#EC4186]/25 transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />

              <dt className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl border border-[#23484B] bg-[#051011] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-200 group-hover:border-[#EC4186]/60 sm:h-14 sm:w-14">
                    <LinkedInModernIcon
                      surface="dark"
                      tone="pink"
                      className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:scale-100 sm:h-9 sm:w-9"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <span className="block font-kalam text-sm font-bold tracking-wider text-[#EC4186] tabular-nums sm:text-[15px]">
                      04 · LinkedIn
                    </span>
                    <span className="mt-0.5 block font-kalam text-[13.5px] text-[#FFFFFF]/72 sm:text-sm">
                      Professional Network
                    </span>
                  </div>
                </div>
                <ArrowUpRightIcon
                  surface="dark"
                  tone="pink"
                  aria-hidden="true"
                  className="mt-1 h-4.5 w-4.5 shrink-0 opacity-75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                />
              </dt>

              <dd className="mt-5 border-t border-[#1A373A] pt-4">
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border border-[#23484B] bg-[#061415] px-4 py-2.5 font-kalam text-[17px] font-bold tracking-wide text-[#FFFFFF] transition-colors duration-150 ease-out hover:border-[#EC4186] hover:bg-[#152529] hover:text-[#EC4186] active:scale-[0.99] motion-reduce:active:scale-100 sm:px-5 sm:text-lg lg:text-[1.15rem] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  <span>Sabarivasan</span>
                </a>
              </dd>
            </div>

            {/* 05 · GitHub */}
            <div className="group/github-card relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#1E3F42] bg-[#0B2022] p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#C8FF00]/65 hover:bg-[#0E2729] hover:shadow-[0_18px_40px_-18px_rgba(200,255,0,0.2)] motion-reduce:hover:translate-y-0 sm:col-span-2 sm:p-6 lg:col-span-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-[0.26] bg-gradient-to-r from-[#C8FF00] to-[#C8FF00]/25 transition-transform duration-300 ease-out group-hover/github-card:scale-x-100 motion-reduce:transition-none"
              />

              <dt className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl border border-[#23484B] bg-[#051011] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-200 group-hover/github-card:border-[#C8FF00]/55 sm:h-14 sm:w-14">
                    <GitHubOctoIcon
                      surface="dark"
                      tone="lime"
                      className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover/github-card:scale-110 motion-reduce:group-hover/github-card:scale-100 sm:h-9 sm:w-9"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <span className="block font-kalam text-sm font-bold tracking-wider text-[#C8FF00] tabular-nums sm:text-[15px]">
                      05 · GitHub
                    </span>
                    <span className="mt-0.5 block font-kalam text-[13.5px] text-[#FFFFFF]/72 sm:text-sm">
                      Code Repositories
                    </span>
                  </div>
                </div>
                <ArrowUpRightIcon
                  surface="dark"
                  tone="lime"
                  aria-hidden="true"
                  className="mt-1 h-4.5 w-4.5 shrink-0 opacity-75 transition-transform duration-200 group-hover/github-card:translate-x-0.5 group-hover/github-card:-translate-y-0.5 group-hover/github-card:opacity-100 motion-reduce:group-hover/github-card:translate-x-0 motion-reduce:group-hover/github-card:translate-y-0"
                />
              </dt>

              <dd className="mt-5 border-t border-[#1A373A] pt-4">
                <a
                  href="https://github.com/sabarig0126"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#23484B] bg-[#061415] px-4 py-2.5 font-kalam text-[17px] font-bold tracking-wide text-[#FFFFFF] transition-colors duration-150 ease-out group-hover/github-card:border-[#C8FF00] group-hover/github-card:bg-[#113134] group-hover/github-card:text-[#C8FF00] active:scale-[0.99] motion-reduce:active:scale-100 sm:px-5 sm:text-lg lg:text-[1.15rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00] after:absolute after:inset-0 after:rounded-2xl"
                >
                  <span>GitHub</span>
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </motion.div>
    </section>
  );
}
