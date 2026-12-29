import { type FormEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, Loader2 } from 'lucide-react';
import {
  AlertCircleIcon,
  ArrowUpRightIcon,
  CheckVerifiedIcon,
  CloseIcon,
  GitHubOctoIcon,
  LinkedInModernIcon,
  MailEnvelopeIcon,
  PhoneSignalIcon,
  SendVectorIcon,
} from '../NextGenIcons';
import { PROFILE } from '../../data/projects';
import { Reference3DIcon } from '../Reference3DIcon';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = '748c9dfd-4dad-4b8d-8bd5-61401d50dfff';
const CALENDLY_BOOKING_URL = 'https://calendly.com/gsabarivasan007/30min';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface FormFieldErrors {
  companyName?: string;
  email?: string;
  message?: string;
}

interface SubmitStatusState {
  status: 'idle' | 'success' | 'error';
  message: string;
}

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

  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FormFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<SubmitStatusState>({
    status: 'idle',
    message: '',
  });

  const submittingRef = useRef(false);
  const companyInputRef = useRef<HTMLInputElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: none) and (pointer: coarse)');
    const syncDeviceType = () => setIsMobileDevice(detectMobileDevice());
    syncDeviceType();
    pointerQuery.addEventListener('change', syncDeviceType);
    return () => pointerQuery.removeEventListener('change', syncDeviceType);
  }, []);

  useEffect(() => {
    if (!isMessageModalOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.setAttribute('aria-hidden', 'true');
      rootEl.inert = true;
    }
    window.dispatchEvent(
      new CustomEvent('portfolio:overlay-blur', {
        detail: { source: 'contact-message-modal', active: true },
      })
    );

    const focusTimer = window.requestAnimationFrame(() => {
      companyInputRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (!submittingRef.current) {
          setIsMessageModalOpen(false);
        }
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled):not([tabindex="-1"]), input:not(:disabled):not([tabindex="-1"]), textarea:not(:disabled):not([tabindex="-1"]), [href]:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !modalRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !modalRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown, true);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      if (rootEl) {
        rootEl.removeAttribute('aria-hidden');
        rootEl.inert = false;
      }
      window.dispatchEvent(
        new CustomEvent('portfolio:overlay-blur', {
          detail: { source: 'contact-message-modal', active: false },
        })
      );
      previousFocusRef.current?.focus?.();
    };
  }, [isMessageModalOpen]);

  const validateFields = (): { valid: boolean; errors: FormFieldErrors } => {
    const errors: FormFieldErrors = {};
    const trimmedCompany = companyName.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedCompany) {
      errors.companyName = 'Please enter your company name.';
    } else if (trimmedCompany.length > 120) {
      errors.companyName = 'Company name must be 120 characters or fewer.';
    }

    if (!trimmedEmail) {
      errors.email = 'Please enter your email address.';
    } else if (trimmedEmail.length > 160) {
      errors.email = 'Email address must be 160 characters or fewer.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!trimmedMessage) {
      errors.message = 'Please enter your message.';
    } else if (trimmedMessage.length > 3000) {
      errors.message = 'Message must be 3,000 characters or fewer.';
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  };

  const handleOpenMessageModal = () => {
    setFieldErrors({});
    setSubmitState({ status: 'idle', message: '' });
    setIsMessageModalOpen(true);
  };

  const handleCloseMessageModal = () => {
    if (submittingRef.current) return;
    setIsMessageModalOpen(false);
  };

  const handleSubmitMessage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    if (botcheck) {
      setCompanyName('');
      setEmail('');
      setMessage('');
      setBotcheck(false);
      setSubmitState({
        status: 'success',
        message: "Your message has been sent to Sabari! He'll get back to you soon.",
      });
      return;
    }

    const { valid, errors } = validateFields();
    setFieldErrors(errors);

    if (!valid) {
      setSubmitState({
        status: 'error',
        message: 'Please fill in all three required fields with valid details.',
      });
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitState({ status: 'idle', message: '' });

    const trimmedCompany = companyName.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 15000);

    try {
      const formData = new FormData();
      formData.append('access_key', WEB3FORMS_ACCESS_KEY);
      formData.append('subject', `Message to Sabari — ${trimmedCompany}`);
      formData.append('from_name', trimmedCompany);
      formData.append('Company Name', trimmedCompany);
      formData.append('email', trimmedEmail);
      formData.append('message', trimmedMessage);
      formData.append('botcheck', '');

      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      const rawText = await response.text();
      let payload: { success?: boolean; message?: string } | null = null;
      try {
        payload = JSON.parse(rawText) as { success?: boolean; message?: string };
      } catch {
        payload = null;
      }

      if (response.ok && payload?.success) {
        setCompanyName('');
        setEmail('');
        setMessage('');
        setFieldErrors({});
        setSubmitState({
          status: 'success',
          message:
            "Your message has been sent to Sabari! He'll get back to you soon.",
        });
      } else {
        setSubmitState({
          status: 'error',
          message:
            payload?.message?.trim() ||
            `Unable to send your message right now. Please try again or email ${PROFILE.email} directly.`,
        });
      }
    } catch {
      setSubmitState({
        status: 'error',
        message: timedOut
          ? `Request timed out while sending your message. Please try again or email ${PROFILE.email}.`
          : `Network error while sending your message. Please check your connection and try again, or email ${PROFILE.email}.`,
      });
    } finally {
      window.clearTimeout(timeoutId);
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const mobileDigits = PROFILE.mobile.replace(/\D/g, '');
  const whatsappNumber = mobileDigits.length === 10 ? `91${mobileDigits}` : mobileDigits;
  const phoneHref = isMobileDevice
    ? `tel:${PROFILE.mobile}`
    : `https://web.whatsapp.com/send?phone=${whatsappNumber}`;

  return (
    <section className="mx-auto flex w-full max-w-[96%] flex-1 flex-col overflow-x-clip px-3 py-5 sm:max-w-[94%] sm:px-5 sm:py-7 lg:max-w-[90%] lg:px-6 lg:py-8 xl:max-w-[min(88%,1520px)]">
      <div className="flex shrink-0 flex-col gap-4 border-b border-white/25 pb-4 sm:pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
            09 · Contact &amp; Networking
          </p>
          <h1 className="mt-1.5 font-road-rage text-[2.4rem] font-normal leading-[1.06] tracking-[0.02em] text-[#FF3B30] sm:text-5xl lg:text-[3.4rem]">
            Connect with {PROFILE.name}
          </h1>
        </div>

        {/* Separate Quick Actions: Message to Sabari (Web3Forms) & Book a Meeting (Calendly) */}
        <div className="flex flex-wrap items-center gap-3 md:justify-end">
          <button
            type="button"
            onClick={handleOpenMessageModal}
            className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl border border-[#C8FF00]/80 bg-[#C8FF00] px-4 py-2.5 font-kalam text-[15.5px] font-bold tracking-wide text-[#081C1D] shadow-[0_12px_28px_-12px_rgba(200,255,0,0.48)] transition-all duration-150 ease-out hover:border-[#FFFFFF] hover:bg-[#d8ff4d] active:scale-[0.98] motion-reduce:active:scale-100 sm:px-5 sm:text-base cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
          >
            <SendVectorIcon surface="light" tone="charcoal" className="h-4.5 w-4.5 shrink-0" />
            <span>Message to Sabari</span>
          </button>

          <a
            href={CALENDLY_BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl border border-[#EC4186]/75 bg-[#0B2022] px-4 py-2.5 font-kalam text-[15.5px] font-bold tracking-wide text-[#FFFFFF] shadow-[0_12px_28px_-14px_rgba(236,65,134,0.45)] transition-all duration-150 ease-out hover:border-[#EC4186] hover:bg-[#EC4186]/20 hover:text-[#FFFFFF] active:scale-[0.98] motion-reduce:active:scale-100 sm:px-5 sm:text-base cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
          >
            <Calendar className="h-4.5 w-4.5 shrink-0 text-[#EC4186]" aria-hidden="true" />
            <span>Book a Meeting</span>
            <ArrowUpRightIcon
              surface="dark"
              tone="pink"
              aria-hidden="true"
              className="h-4 w-4 shrink-0 opacity-85"
            />
          </a>
        </div>
      </div>

      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 flex flex-1 flex-col sm:mt-7"
      >
        {/* Solid Editorial + Neon Tech Direct Channels Panel */}
        <div className="glass-orbit-border relative flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-[#1B3B3E] bg-[#061415] p-5 shadow-[0_24px_64px_-22px_rgba(0,0,0,0.82)] sm:p-7 lg:p-9">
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
                Academic &amp; technical inquiries.
              </p>
            </div>
            <p className="font-kalam text-sm tracking-wider text-[#C8FF00] tabular-nums sm:pb-1 sm:text-[15px]">
              01 — 05 · Open Channels
            </p>
          </div>

          {/* Balanced 6-Column Solid Contact Card Grid */}
          <dl className="mt-5 grid flex-1 grid-cols-1 gap-4 text-sm sm:mt-6 sm:grid-cols-2 sm:gap-5 lg:grid-cols-6 lg:gap-5">
            {/* 01 · Email */}
            <div className="glass-orbit-border group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#1E3F42] bg-[#0B2022] p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#C8FF00]/65 hover:bg-[#0E2729] hover:shadow-[0_18px_40px_-18px_rgba(200,255,0,0.22)] motion-reduce:hover:translate-y-0 sm:p-6 lg:col-span-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-[0.26] bg-gradient-to-r from-[#C8FF00] to-[#C8FF00]/25 transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />

              <dt className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <MailEnvelopeIcon
                    surface="dark"
                    tone="lime"
                    className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:scale-100 sm:h-9 sm:w-9"
                  />
                  <div>
                    <span className="block font-kalam text-sm font-bold tracking-wider text-[#C8FF00] tabular-nums sm:text-[15px]">
                      01 · Email
                    </span>
                    <span className="mt-0.5 block font-kalam text-[13.5px] text-[#FFFFFF]/82 sm:text-sm">
                      Direct Email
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
            <div className="glass-orbit-border group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#1E3F42] bg-[#0B2022] p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#EC4186]/70 hover:bg-[#0E2729] hover:shadow-[0_18px_40px_-18px_rgba(236,65,134,0.24)] motion-reduce:hover:translate-y-0 sm:p-6 lg:col-span-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-[0.26] bg-gradient-to-r from-[#EC4186] to-[#EC4186]/25 transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />

              <dt className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <PhoneSignalIcon
                    surface="dark"
                    tone="pink"
                    className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:scale-100 sm:h-9 sm:w-9"
                  />
                  <div>
                    <span className="block font-kalam text-sm font-bold tracking-wider text-[#EC4186] tabular-nums sm:text-[15px]">
                      02 · Mobile
                    </span>
                    <span className="mt-0.5 block font-kalam text-[13.5px] text-[#FFFFFF]/82 sm:text-sm">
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
            <div className="glass-orbit-border group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#1E3F42] bg-[#0B2022] p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#C8FF00]/65 hover:bg-[#0E2729] hover:shadow-[0_18px_40px_-18px_rgba(200,255,0,0.2)] motion-reduce:hover:translate-y-0 sm:p-6 lg:col-span-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-[0.26] bg-gradient-to-r from-[#C8FF00] to-[#C8FF00]/25 transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />

              <dt className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <Reference3DIcon
                    name="map-pin"
                    surface="dark"
                    tone="lime"
                    className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:scale-100 sm:h-9 sm:w-9"
                  />
                  <div>
                    <span className="block font-kalam text-sm font-bold tracking-wider text-[#C8FF00] tabular-nums sm:text-[15px]">
                      03 · Location
                    </span>
                    <span className="mt-0.5 block font-kalam text-[13.5px] text-[#FFFFFF]/82 sm:text-sm">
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
            <div className="glass-orbit-border group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#1E3F42] bg-[#0B2022] p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#EC4186]/70 hover:bg-[#0E2729] hover:shadow-[0_18px_40px_-18px_rgba(236,65,134,0.22)] motion-reduce:hover:translate-y-0 sm:p-6 lg:col-span-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-[0.26] bg-gradient-to-r from-[#EC4186] to-[#EC4186]/25 transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />

              <dt className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <LinkedInModernIcon
                    surface="dark"
                    tone="pink"
                    className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:scale-100 sm:h-9 sm:w-9"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block font-kalam text-sm font-bold tracking-wider text-[#EC4186] tabular-nums sm:text-[15px]">
                      04 · LinkedIn
                    </span>
                    <span className="mt-0.5 block font-kalam text-[13.5px] text-[#FFFFFF]/82 sm:text-sm">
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
            <div className="glass-orbit-border group/github-card relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#1E3F42] bg-[#0B2022] p-5 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#C8FF00]/65 hover:bg-[#0E2729] hover:shadow-[0_18px_40px_-18px_rgba(200,255,0,0.2)] motion-reduce:hover:translate-y-0 sm:col-span-2 sm:p-6 lg:col-span-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-[0.26] bg-gradient-to-r from-[#C8FF00] to-[#C8FF00]/25 transition-transform duration-300 ease-out group-hover/github-card:scale-x-100 motion-reduce:transition-none"
              />

              <dt className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <GitHubOctoIcon
                    surface="dark"
                    tone="lime"
                    className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover/github-card:scale-110 motion-reduce:group-hover/github-card:scale-100 sm:h-9 sm:w-9"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block font-kalam text-sm font-bold tracking-wider text-[#C8FF00] tabular-nums sm:text-[15px]">
                      05 · GitHub
                    </span>
                    <span className="mt-0.5 block font-kalam text-[13.5px] text-[#FFFFFF]/82 sm:text-sm">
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
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#23484B] bg-[#061415] px-4 py-2.5 font-kalam text-[17px] font-bold tracking-wide text-[#FFFFFF] transition-colors duration-150 ease-out hover:border-[#C8FF00] hover:bg-[#113134] hover:text-[#C8FF00] active:scale-[0.99] motion-reduce:active:scale-100 sm:px-5 sm:text-lg lg:text-[1.15rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00]"
                >
                  <span>GitHub</span>
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </motion.div>

      {/* Message to Sabari Modal (Web3Forms) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isMessageModalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-sabari-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1, ease: [0.16, 1, 0.3, 1] }}
            onClick={handleCloseMessageModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#081C1D]/78 p-3 backdrop-blur-xl sm:p-6"
          >
            <motion.div
              ref={modalRef}
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.11, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-orbit-border relative flex max-h-[92dvh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-[#1B3B3E] bg-[#061415] text-[#FFFFFF] shadow-[0_32px_80px_-18px_rgba(0,0,0,0.88),0_0_46px_-14px_rgba(200,255,0,0.16)]"
            >
              {/* Top Neon Accent Line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#C8FF00] via-[#EC4186] to-[#C8FF00]/35"
              />

              {/* Modal Header */}
              <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#193638] px-5 pt-5 pb-4 sm:px-7 sm:pt-6">
                <div>
                  <p className="font-kalam text-sm font-bold tracking-wider text-[#C8FF00]">
                    Direct Message
                  </p>
                  <h2
                    id="message-sabari-title"
                    className="mt-0.5 font-caveat text-3xl font-normal tracking-wide text-[#FEF309] sm:text-4xl"
                  >
                    Message to Sabari
                  </h2>
                  <p className="mt-1 font-kalam text-[14.5px] leading-snug text-[#FFFFFF]/85 sm:text-[15px]">
                    Send a message directly to {PROFILE.name}.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleCloseMessageModal}
                  aria-label="Close Message to Sabari dialog"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  <CloseIcon surface="dark" tone="silver" className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Form Body (Exactly 3 Fields: Company Name, Email Address, Message) */}
              <form
                onSubmit={handleSubmitMessage}
                noValidate
                autoComplete="off"
                className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6"
              >
                <input
                  type="checkbox"
                  name="botcheck"
                  checked={botcheck}
                  onChange={(e) => setBotcheck(e.target.checked)}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="sr-only"
                />
                <div>
                  <label
                    htmlFor="contact-company-name"
                    className="block font-kalam text-sm font-bold tracking-wide text-[#C8FF00] sm:text-[15px]"
                  >
                    Company Name <span className="text-[#EC4186]">*</span>
                  </label>
                  <input
                    ref={companyInputRef}
                    id="contact-company-name"
                    name="company_name"
                    type="text"
                    required
                    maxLength={120}
                    disabled={isSubmitting}
                    value={companyName}
                    onChange={(e) => {
                      setCompanyName(e.target.value);
                      if (fieldErrors.companyName) {
                        setFieldErrors((prev) => ({ ...prev, companyName: undefined }));
                      }
                    }}
                    placeholder="Enter your company name"
                    autoComplete="off"
                    aria-invalid={Boolean(fieldErrors.companyName)}
                    aria-describedby={fieldErrors.companyName ? 'company-name-error' : undefined}
                    className="mt-1.5 w-full rounded-xl border border-[#23484B] bg-[#0B2022] px-4 py-2.5 font-kalam text-[15.5px] text-[#FFFFFF] placeholder:text-[#FFFFFF]/45 transition-colors focus:border-[#C8FF00] focus:outline-none focus:ring-1 focus:ring-[#C8FF00] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  {fieldErrors.companyName && (
                    <p
                      id="company-name-error"
                      role="alert"
                      className="mt-1.5 font-kalam text-[13.5px] text-[#EC4186]"
                    >
                      {fieldErrors.companyName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email-address"
                    className="block font-kalam text-sm font-bold tracking-wide text-[#C8FF00] sm:text-[15px]"
                  >
                    Email Address <span className="text-[#EC4186]">*</span>
                  </label>
                  <input
                    id="contact-email-address"
                    name="email"
                    type="email"
                    required
                    maxLength={160}
                    disabled={isSubmitting}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    placeholder="you@company.com"
                    autoComplete="off"
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'email-address-error' : undefined}
                    className="mt-1.5 w-full rounded-xl border border-[#23484B] bg-[#0B2022] px-4 py-2.5 font-kalam text-[15.5px] text-[#FFFFFF] placeholder:text-[#FFFFFF]/45 transition-colors focus:border-[#C8FF00] focus:outline-none focus:ring-1 focus:ring-[#C8FF00] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  {fieldErrors.email && (
                    <p
                      id="email-address-error"
                      role="alert"
                      className="mt-1.5 font-kalam text-[13.5px] text-[#EC4186]"
                    >
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-kalam text-sm font-bold tracking-wide text-[#C8FF00] sm:text-[15px]"
                  >
                    Message <span className="text-[#EC4186]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={4}
                    maxLength={3000}
                    disabled={isSubmitting}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (fieldErrors.message) {
                        setFieldErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    placeholder="Write your message for Sabari..."
                    autoComplete="off"
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                    className="mt-1.5 w-full resize-y rounded-xl border border-[#23484B] bg-[#0B2022] px-4 py-2.5 font-kalam text-[15.5px] leading-relaxed text-[#FFFFFF] placeholder:text-[#FFFFFF]/45 transition-colors focus:border-[#C8FF00] focus:outline-none focus:ring-1 focus:ring-[#C8FF00] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  {fieldErrors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-1.5 font-kalam text-[13.5px] text-[#EC4186]"
                    >
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {submitState.status === 'success' && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-2.5 rounded-xl border border-[#C8FF00]/65 bg-[#0B2022] px-4 py-3 font-kalam text-[14.5px] leading-snug text-[#C8FF00]"
                  >
                    <CheckVerifiedIcon
                      surface="dark"
                      tone="lime"
                      className="mt-0.5 h-4.5 w-4.5 shrink-0"
                    />
                    <span>{submitState.message}</span>
                  </div>
                )}

                {submitState.status === 'error' && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="flex items-start gap-2.5 rounded-xl border border-[#EC4186]/75 bg-[#0B2022] px-4 py-3 font-kalam text-[14.5px] leading-snug text-[#FFFFFF]"
                  >
                    <AlertCircleIcon
                      surface="dark"
                      tone="pink"
                      className="mt-0.5 h-4.5 w-4.5 shrink-0"
                    />
                    <span>{submitState.message}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#193638] pt-4">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleCloseMessageModal}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#23484B] bg-[#0B2022] px-4 py-2 font-kalam text-[15px] font-bold text-[#FFFFFF]/88 transition-colors hover:border-white/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                  >
                    Close
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#C8FF00]/80 bg-[#C8FF00] px-5 py-2 font-kalam text-[15.5px] font-bold tracking-wide text-[#081C1D] shadow-[0_10px_26px_-12px_rgba(200,255,0,0.5)] transition-all duration-150 hover:border-[#FFFFFF] hover:bg-[#d8ff4d] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin shrink-0" aria-hidden="true" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <SendVectorIcon
                          surface="light"
                          tone="charcoal"
                          className="h-4.5 w-4.5 shrink-0"
                        />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}

