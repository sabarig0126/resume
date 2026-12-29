import {
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQ_ITEMS, type FaqItem } from '../data/portfolioContext';
import { triggerCrystalBurst } from '../lib/glassEffects';
import { captureLiveWebsiteContext } from '../lib/liveWebsiteContext';
import { soundEffects } from '../lib/soundEffects';
import { ChatMarkdown } from './ChatMarkdown';
import {
  AlertCircleIcon,
  CheckMarkIcon,
  ChevronDownIcon,
  ChevronNextIcon,
  CloseIcon,
  CopyDocsIcon,
  RefreshLoopIcon,
  SendVectorIcon,
  StopBlockIcon,
  TrashBinIcon,
} from './NextGenIcons';
import { RobotMascot } from './RobotMascot';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isFaq?: boolean;
  faqId?: string;
}

interface ActiveChatAnimState {
  thinkingTimerId: number | null;
  typingRafId: number | null;
  typingSafetyTimerId: number | null;
  assistantMsgId: string;
  fullAnswer: string;
  isFaq: boolean;
  faqId?: string;
  phase: 'thinking' | 'typing';
}

const WELCOME_MESSAGE =
  "Hey! I'm Luna🌜. Ask me anything about my Sabari's website, tech, or just chat!";

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const ChatLauncher = memo(function ChatLauncher({
  launcherRef,
  isOpen,
  onToggle,
}: {
  launcherRef: RefObject<HTMLButtonElement | null>;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      ref={launcherRef}
      type="button"
      draggable={false}
      data-sfx="custom"
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-label={
        isOpen
          ? 'Sabari’s Luna FAQ & Ask Luna — Close chat'
          : 'Sabari’s Luna FAQ & Ask Luna — Open chat'
      }
      data-tooltip="Sabari’s Luna"
      data-tooltip-pos="top-end"
      className="touch-press fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)] select-none rounded-full transition-transform duration-200 hover:scale-[1.02] sm:bottom-6 sm:right-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
    >
      <span className="glass-surface glass-interactive inline-flex max-w-full items-center gap-2 rounded-full border border-white/45 bg-gradient-to-r from-[#081C1D]/95 via-[#081C1D]/90 to-[#EC4186]/16 py-1.5 pl-1.5 pr-3.5 text-left shadow-[0_14px_34px_-8px_rgba(8,28,29,0.58),0_0_24px_-6px_rgba(236,65,134,0.22)] backdrop-blur-xl hover:border-[#C8FF00]/75 sm:gap-3 sm:pl-2 sm:pr-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/65 bg-transparent shadow-[0_0_14px_-2px_rgba(200,255,0,0.4)] sm:h-11 sm:w-11">
          <RobotMascot className="h-full w-full" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-bold leading-tight text-[#C8FF00] sm:text-[17px]">
            Sabari’s Luna
          </span>
          {' '}
          <span className="block truncate text-xs italic leading-tight text-[#FFFFFF]/88 sm:text-[13px]">
            FAQ &amp; Ask Luna<span aria-hidden="true">🌜</span>
          </span>
        </span>
      </span>
    </button>
  );
});

const FaqSection = memo(function FaqSection({
  isFaqSectionOpen,
  isBusy,
  onFaqClick,
}: {
  isFaqSectionOpen: boolean;
  isBusy: boolean;
  onFaqClick: (faq: FaqItem, originEl?: HTMLElement) => void;
}) {
  return (
    <AnimatePresence initial={false}>
      {isFaqSectionOpen && (
        <motion.div
          key="faq-questions-list"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden"
        >
          <div className="rounded-xl border border-white/25 bg-[#081C1D]/72 p-2 shadow-inner">
            <div className="flex flex-col gap-1.5">
              {FAQ_ITEMS.map((faq) => (
                <button
                  key={faq.id}
                  type="button"
                  data-sfx="custom"
                  disabled={isBusy}
                  onClick={(e) => onFaqClick(faq, e.currentTarget)}
                  className="group flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-lg border border-white/25 bg-[#081C1D]/62 px-3 py-2 text-left text-sm font-medium text-white transition-all hover:border-[#C8FF00]/65 hover:bg-[#EC4186]/16 hover:text-white disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  <span className="min-w-0 flex-1 break-words leading-snug">{faq.question}</span>
                  <ChevronNextIcon surface="dark" tone="silver" className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

const ChatMessageBubble = memo(function ChatMessageBubble({
  msg,
  isTypingThis,
  isLatestAssistant,
  isBusy,
  onRegenerate,
}: {
  msg: ChatMessage;
  isTypingThis: boolean;
  isLatestAssistant: boolean;
  isBusy: boolean;
  onRegenerate: (msgId: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  const handleCopy = (e: ReactMouseEvent<HTMLButtonElement>) => {
    const buttonEl = e.currentTarget;
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      return;
    }
    soundEffects.playCopy();
    triggerCrystalBurst(buttonEl, 'sparkle');
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 1600);
    void navigator.clipboard.writeText(msg.content).catch(() => {
      // Clipboard write unavailable in restricted browser context
    });
  };

  if (msg.role === 'user') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
        className="flex justify-end"
      >
        <div className="max-w-[86%] overflow-hidden rounded-2xl rounded-tr-sm border border-[#EC4186]/48 bg-gradient-to-br from-[#081C1D]/95 via-[#081C1D]/90 to-[#EC4186]/38 px-3.5 py-2.5 text-[14.5px] font-medium text-[#FFFFFF] shadow-[0_6px_18px_-8px_rgba(8,28,29,0.45)]">
          <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] leading-relaxed">
            {msg.content}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-start gap-2.5 pr-2"
    >
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/55 bg-transparent shadow-[0_0_10px_-3px_rgba(200,255,0,0.4)]">
        <RobotMascot className="h-full w-full" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="overflow-hidden rounded-2xl rounded-tl-sm border border-white/30 bg-[#081C1D]/82 px-3.5 py-2.5 text-[#FFFFFF] shadow-[0_8px_22px_-10px_rgba(8,28,29,0.48),inset_0_1px_0_rgba(255,255,255,0.22)] break-words [overflow-wrap:anywhere]">
          <ChatMarkdown content={msg.content} />
          {isTypingThis && (
            <span
              aria-hidden="true"
              className="mt-1 inline-block h-3.5 w-[2px] animate-pulse rounded-full bg-[#C8FF00] align-middle"
            />
          )}
        </div>

        {!isTypingThis && msg.content.trim().length > 0 && (
          <div className="mt-1.5 space-y-1 pl-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-sfx="custom"
                onClick={handleCopy}
                aria-label={copied ? 'Response copied' : 'Copy response'}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#FFFFFF]/82 transition-colors hover:bg-white/15 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
              >
                {copied ? (
                  <>
                    <CheckMarkIcon surface="dark" tone="lime" className="h-3.5 w-3.5" />
                    <span className="text-[#C8FF00]">Copied</span>
                  </>
                ) : (
                  <>
                    <CopyDocsIcon surface="dark" tone="silver" className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              {isLatestAssistant && (
                <button
                  type="button"
                  data-sfx="custom"
                  disabled={isBusy}
                  onClick={() => onRegenerate(msg.id)}
                  aria-label="Regenerate response"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#FFFFFF]/82 transition-colors hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EC4186]"
                >
                  <RefreshLoopIcon surface="dark" tone="silver" className="h-3.5 w-3.5" />
                  <span>Regenerate</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
});

const ChatInputForm = memo(function ChatInputForm({
  isBusy,
  clearNonce,
  onSendMessage,
  onStopGenerating,
}: {
  isBusy: boolean;
  clearNonce: number;
  onSendMessage: (trimmedText: string, honeypot: string) => boolean;
  onStopGenerating: () => void;
}) {
  const [inputValue, setInputValue] = useState('');
  const [honeypotValue, setHoneypotValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastSubmitAtRef = useRef(0);

  const syncTextareaHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    if (!el.value) {
      el.style.height = '';
      return;
    }
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  }, []);

  useEffect(() => {
    if (clearNonce > 0) {
      setInputValue('');
      setValidationError(null);
      if (textareaRef.current) {
        textareaRef.current.style.height = '';
      }
    }
  }, [clearNonce]);

  const submitCurrentInput = useCallback(() => {
    if (isBusy) return;

    const trimmed = inputValue.trim();
    if (!trimmed) {
      setValidationError('Please enter a message before sending.');
      textareaRef.current?.focus();
      return;
    }

    if (trimmed.length > 2000) {
      setValidationError('Messages cannot exceed 2000 characters.');
      textareaRef.current?.focus();
      return;
    }

    const now = Date.now();
    if (now - lastSubmitAtRef.current < 700) {
      setValidationError('Please wait a moment before sending another message.');
      return;
    }

    const accepted = onSendMessage(trimmed, honeypotValue);
    if (accepted) {
      soundEffects.playSend();
      lastSubmitAtRef.current = now;
      setValidationError(null);
      setInputValue('');
      if (textareaRef.current) {
        textareaRef.current.style.height = '';
      }
    }
  }, [honeypotValue, inputValue, isBusy, onSendMessage]);

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitCurrentInput();
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submitCurrentInput();
    }
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="flex shrink-0 flex-col border-t border-white/25 bg-[#081C1D]/88 px-3 py-2.5 sm:px-3.5"
    >
      {/* Offscreen Honeypot for Automated Bot Detection */}
      <input
        type="text"
        name="website"
        value={honeypotValue}
        onChange={(e) => setHoneypotValue(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      {/* Main Chat Input Row */}
      <div className="flex items-center gap-2 rounded-2xl border border-white/35 bg-[#081C1D]/72 py-1.5 pl-3.5 pr-1.5 shadow-inner transition-colors focus-within:border-[#C8FF00] focus-within:ring-2 focus-within:ring-[#C8FF00]/25">
        <textarea
          ref={textareaRef}
          rows={1}
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (validationError) setValidationError(null);
            syncTextareaHeight();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ask Luna🌜 anything..."
          aria-label="Ask Luna🌜 anything"
          aria-invalid={validationError ? true : undefined}
          aria-describedby={validationError ? 'chat-validation-error' : undefined}
          maxLength={2001}
          className="no-scrollbar max-h-24 min-h-[36px] w-full min-w-0 flex-1 resize-none bg-transparent py-2 text-[16px] leading-[22px] text-white placeholder:text-[#FFFFFF]/65 focus:outline-none sm:text-[14.5px] sm:leading-[22px]"
        />

        {isBusy ? (
          <button
            type="button"
            onClick={onStopGenerating}
            aria-label="Stop generating"
            data-tooltip="Stop generating"
            data-tooltip-pos="top-end"
            className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/55 bg-[#EC4186] transition-colors hover:bg-[#EC4186]/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
          >
            <StopBlockIcon surface="pink" className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="submit"
            data-sfx="custom"
            disabled={!inputValue.trim()}
            aria-label="Send message"
            data-tooltip="Send message"
            data-tooltip-pos="top-end"
            className="icon-btn-light-to-dark relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C8FF00] text-[#081C1D] shadow-[0_0_14px_-3px_rgba(200,255,0,0.48)] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:bg-white/20 disabled:bg-none disabled:text-white/75 disabled:opacity-75 disabled:shadow-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
          >
            <SendVectorIcon surface="light" className="h-4.5 w-4.5" />
          </button>
        )}
      </div>
      {validationError ? (
        <p
          id="chat-validation-error"
          role="alert"
          className="mt-1.5 px-1 text-xs font-medium text-[#C8FF00]"
        >
          {validationError}
        </p>
      ) : (
        <p className="mt-1 hidden px-1 text-xs text-[#FFFFFF]/75 sm:block">
          Enter to send · Shift+Enter for new line
        </p>
      )}
    </form>
  );
});

function resolveChatEndpoint(): string {
  const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim();
  if (!rawBase || rawBase.includes('*')) {
    return '/api/chat';
  }
  if (/^https?:\/\//i.test(rawBase)) {
    try {
      const parsed = new URL(rawBase);
      const cleanPath = parsed.pathname.replace(/\/+$/, '').replace(/\/api$/i, '');
      return `${parsed.origin}${cleanPath}/api/chat`;
    } catch {
      return '/api/chat';
    }
  }
  return '/api/chat';
}

function isWarmupHtmlResponse(status: number, contentType: string, rawText: string): boolean {
  if (status === 502 || status === 503 || status === 504) {
    return true;
  }
  if (!contentType.includes('text/html')) {
    return false;
  }
  return /warmup|warming up|starting.*server|_aistudio-iframe/i.test(rawText) && !/<div id="root"/i.test(rawText);
}

export function PortfolioChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isFaqSectionOpen, setIsFaqSectionOpen] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [clearNonce, setClearNonce] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [typingMsgId, setTypingMsgId] = useState<string | null>(null);
  const [errorInfo, setErrorInfo] = useState<{
    message: string;
    retryPayload: Array<{ role: 'user' | 'assistant'; content: string }>;
    honeypot: string;
  } | null>(null);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const chatboxRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollContentRef = useRef<HTMLDivElement | null>(null);
  const scrollRafRef = useRef<number>(0);
  const userScrolledUpRef = useRef(false);
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;
  const inFlightRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeAnimRef = useRef<ActiveChatAnimState | null>(null);

  const isBusy = isLoading || isThinking || typingMsgId !== null;

  const pinScrollToBottom = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, []);

  const scrollToBottom = useCallback(
    (force = false) => {
      if (!force && userScrolledUpRef.current) return;
      if (scrollRafRef.current) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      pinScrollToBottom();
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = 0;
        pinScrollToBottom();
      });
    },
    [pinScrollToBottom]
  );

  useEffect(() => {
    if (!isOpen) return;
    scrollToBottom(false);
  }, [isOpen, messages, isLoading, isThinking, typingMsgId, errorInfo, scrollToBottom]);

  // Keep scroll anchored cleanly when markdown expands or mobile keyboard resizes visualViewport
  useEffect(() => {
    if (!isOpen) return;
    const contentEl = scrollContentRef.current;
    let observer: ResizeObserver | null = null;
    if (contentEl && typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(() => {
        if (!userScrolledUpRef.current) {
          pinScrollToBottom();
        }
      });
      observer.observe(contentEl);
    }

    const handleViewportResize = () => {
      if (!userScrolledUpRef.current) {
        scrollToBottom(true);
      }
    };
    window.visualViewport?.addEventListener('resize', handleViewportResize);

    return () => {
      observer?.disconnect();
      window.visualViewport?.removeEventListener('resize', handleViewportResize);
    };
  }, [isOpen, pinScrollToBottom, scrollToBottom]);

  // Pause background 3D canvas while full-screen backdrop blur overlay is visible
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('portfolio:overlay-blur', {
        detail: { source: 'chatbot', active: isOpen },
      })
    );
    return () => {
      if (isOpen) {
        window.dispatchEvent(
          new CustomEvent('portfolio:overlay-blur', {
            detail: { source: 'chatbot', active: false },
          })
        );
      }
    };
  }, [isOpen]);

  // Cleanup active requests, rAF, and timers on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (scrollRafRef.current) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      const active = activeAnimRef.current;
      if (active) {
        if (active.thinkingTimerId !== null) {
          window.clearTimeout(active.thinkingTimerId);
        }
        if (active.typingRafId !== null) {
          window.cancelAnimationFrame(active.typingRafId);
        }
        if (active.typingSafetyTimerId !== null) {
          window.clearTimeout(active.typingSafetyTimerId);
        }
        activeAnimRef.current = null;
      }
    };
  }, []);

  const handleOpenToggle = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        userScrolledUpRef.current = false;
        soundEffects.playModalOpen();
      } else {
        soundEffects.playModalClose();
      }
      return next;
    });
  }, []);

  const handleClose = useCallback((burstOrigin?: Element | null) => {
    const shouldRestoreFocus = Boolean(
      chatboxRef.current &&
        document.activeElement instanceof Node &&
        chatboxRef.current.contains(document.activeElement)
    );
    soundEffects.playModalClose();
    const origin = burstOrigin ?? closeButtonRef.current;
    if (origin) {
      triggerCrystalBurst(origin, 'dissolve');
    }
    setIsOpen(false);
    if (shouldRestoreFocus) {
      window.requestAnimationFrame(() => {
        launcherRef.current?.focus();
      });
    }
  }, []);

  // Auto-close chatbox on outside click or Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (document.querySelector('[role="dialog"]')) return;

      const target = e.target;
      if (!(target instanceof Node)) return;
      if (chatboxRef.current?.contains(target)) return;
      if (launcherRef.current?.contains(target)) return;

      handleClose(closeButtonRef.current);
    };

    const handleEscapeKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[role="dialog"]')) return;
        e.preventDefault();
        handleClose(closeButtonRef.current);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown, true);
    window.addEventListener('keydown', handleEscapeKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown, true);
      window.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isOpen, handleClose]);

  const stopTypingAnimation = useCallback((mode: 'keep-partial' | 'commit-full' | 'discard') => {
    const active = activeAnimRef.current;
    if (!active) return;

    if (active.thinkingTimerId !== null) {
      window.clearTimeout(active.thinkingTimerId);
    }
    if (active.typingRafId !== null) {
      window.cancelAnimationFrame(active.typingRafId);
    }
    if (active.typingSafetyTimerId !== null) {
      window.clearTimeout(active.typingSafetyTimerId);
    }
    activeAnimRef.current = null;
    setIsThinking(false);
    setTypingMsgId(null);

    if (mode === 'discard' || mode === 'keep-partial') {
      return;
    }

    if (active.phase === 'thinking') {
      setMessages((prev) => [
        ...prev,
        {
          id: active.assistantMsgId,
          role: 'assistant',
          content: active.fullAnswer,
          isFaq: active.isFaq,
          faqId: active.faqId,
        },
      ]);
    } else {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === active.assistantMsgId ? { ...m, content: active.fullAnswer } : m
        )
      );
    }
  }, []);

  const startTypingReveal = useCallback(
    (fullText: string, options?: { isFaq?: boolean; faqId?: string }) => {
      stopTypingAnimation('commit-full');

      const assistantMsgId = createId();
      const chars = Array.from(fullText);
      const totalChars = chars.length;
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion || totalChars <= 1) {
        setMessages((prev) => [
          ...prev,
          {
            id: assistantMsgId,
            role: 'assistant',
            content: fullText,
            isFaq: options?.isFaq,
            faqId: options?.faqId,
          },
        ]);
        activeAnimRef.current = null;
        setTypingMsgId(null);
        return;
      }

      const animState: ActiveChatAnimState = {
        thinkingTimerId: null,
        typingRafId: null,
        typingSafetyTimerId: null,
        assistantMsgId,
        fullAnswer: fullText,
        isFaq: Boolean(options?.isFaq),
        faqId: options?.faqId,
        phase: 'typing',
      };
      activeAnimRef.current = animState;
      setTypingMsgId(assistantMsgId);

      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          role: 'assistant',
          content: chars.slice(0, 1).join(''),
          isFaq: options?.isFaq,
          faqId: options?.faqId,
        },
      ]);

      const startTime = performance.now();
      const totalDurationMs = Math.min(2000, Math.max(360, totalChars * 9));
      let lastShownLength = 1;
      let lastCommitTime = startTime;

      const finishReveal = () => {
        if (activeAnimRef.current !== animState) return;
        if (animState.typingRafId !== null) {
          window.cancelAnimationFrame(animState.typingRafId);
          animState.typingRafId = null;
        }
        if (animState.typingSafetyTimerId !== null) {
          window.clearTimeout(animState.typingSafetyTimerId);
          animState.typingSafetyTimerId = null;
        }
        activeAnimRef.current = null;
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? { ...m, content: fullText } : m))
        );
        setTypingMsgId(null);
      };

      // Guarantee full message renders even if requestAnimationFrame is throttled
      animState.typingSafetyTimerId = window.setTimeout(finishReveal, totalDurationMs + 180);

      const step = (now: number) => {
        if (activeAnimRef.current !== animState) return;

        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / totalDurationMs);
        const nextLength =
          progress >= 1
            ? totalChars
            : Math.max(lastShownLength, Math.floor(progress * totalChars));

        const isDone = nextLength >= totalChars;
        if (isDone) {
          finishReveal();
          return;
        }

        if (nextLength > lastShownLength && now - lastCommitTime >= 24) {
          lastShownLength = nextLength;
          lastCommitTime = now;
          const partial = chars.slice(0, nextLength).join('');
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantMsgId ? { ...m, content: partial } : m))
          );
        }

        animState.typingRafId = window.requestAnimationFrame(step);
      };

      animState.typingRafId = window.requestAnimationFrame(step);
    },
    [stopTypingAnimation]
  );

  const handleStopGenerating = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    inFlightRef.current = false;
    setIsLoading(false);
    stopTypingAnimation('keep-partial');
  }, [stopTypingAnimation]);

  const handleClearChat = useCallback((e?: ReactMouseEvent<HTMLButtonElement>) => {
    soundEffects.playDissolve();
    if (e?.currentTarget) {
      triggerCrystalBurst(e.currentTarget, 'dissolve');
    }
    stopTypingAnimation('discard');
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    inFlightRef.current = false;
    setIsLoading(false);
    setErrorInfo(null);
    setMessages([]);
    setClearNonce((n) => n + 1);
    setIsFaqSectionOpen(true);
  }, [stopTypingAnimation]);

  const handleToggleFaqSection = useCallback(() => {
    soundEffects.playGlassInteract();
    setIsFaqSectionOpen((prev) => {
      const next = !prev;
      if (next) {
        window.requestAnimationFrame(() => {
          scrollContainerRef.current?.scrollTo({
            top: 0,
            behavior: 'smooth',
          });
        });
      }
      return next;
    });
  }, []);

  const sendToGroq = useCallback(
    async (
      payloadMessages: Array<{ role: 'user' | 'assistant'; content: string }>,
      honeypot: string
    ) => {
      if (inFlightRef.current) return;

      inFlightRef.current = true;
      setIsLoading(true);
      setErrorInfo(null);

      const controller = new AbortController();
      abortControllerRef.current = controller;
      let timedOut = false;
      const timeoutId = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, 30000);

      const chatEndpoint = resolveChatEndpoint();

      try {
        const liveContext = captureLiveWebsiteContext();
        const requestBody = JSON.stringify({
          messages: payloadMessages,
          liveContext,
          website: honeypot,
        });

        const executeFetch = () =>
          fetch(chatEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            cache: 'no-store',
            body: requestBody,
            signal: controller.signal,
          });

        let response = await executeFetch();
        let contentType = (response.headers.get('content-type') || '').toLowerCase();
        let rawText = await response.text();

        // Retry once cleanly if the reverse proxy served a transient warmup page
        if (!contentType.includes('json') && isWarmupHtmlResponse(response.status, contentType, rawText)) {
          await new Promise((resolve) => window.setTimeout(resolve, 1400));
          if (controller.signal.aborted) return;
          response = await executeFetch();
          contentType = (response.headers.get('content-type') || '').toLowerCase();
          rawText = await response.text();
        }

        const trimmedText = rawText.trim();
        const looksLikeJson =
          contentType.includes('json') ||
          trimmedText.startsWith('{') ||
          trimmedText.startsWith('[');

        if (!looksLikeJson) {
          console.error('[Luna Chat] Unexpected non-JSON response from chat API:', {
            endpoint: chatEndpoint,
            status: response.status,
            contentType,
            bodyPreview: trimmedText.slice(0, 240),
          });
          setErrorInfo({
            message:
              'Luna🌜 ran into an unexpected response. Please retry in a moment.',
            retryPayload: payloadMessages,
            honeypot,
          });
          return;
        }

        let data: { reply?: string; error?: string } = {};
        try {
          data = (trimmedText ? JSON.parse(trimmedText) : {}) as {
            reply?: string;
            error?: string;
          };
        } catch {
          console.error('[Luna Chat] Invalid JSON body from chat API:', {
            endpoint: chatEndpoint,
            status: response.status,
            contentType,
            bodyPreview: trimmedText.slice(0, 240),
          });
          setErrorInfo({
            message: 'Failed to parse response from /api/chat. Please retry.',
            retryPayload: payloadMessages,
            honeypot,
          });
          return;
        }

        if (!response.ok) {
          const errMessage =
            data.error ||
            `Request failed (${response.status}). Please try again.`;
          setErrorInfo({
            message: errMessage,
            retryPayload: payloadMessages,
            honeypot,
          });
          return;
        }

        const replyText = data.reply?.trim();
        if (!replyText) {
          setErrorInfo({
            message: 'Luna🌜 returned an empty reply. Please retry.',
            retryPayload: payloadMessages,
            honeypot,
          });
          return;
        }

        inFlightRef.current = false;
        setIsLoading(false);
        soundEffects.playReceive();
        startTypingReveal(replyText, { isFaq: false });
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') {
          if (timedOut) {
            setErrorInfo({
              message: 'Luna🌜 took a little too long to respond. Please retry.',
              retryPayload: payloadMessages,
              honeypot,
            });
          }
          return;
        }
        setErrorInfo({
          message:
            'Network error while contacting Luna🌜. Please check your connection and retry.',
          retryPayload: payloadMessages,
          honeypot,
        });
      } finally {
        window.clearTimeout(timeoutId);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        inFlightRef.current = false;
        setIsLoading(false);
      }
    },
    [startTypingReveal]
  );

  const handleFaqClick = useCallback(
    (faq: FaqItem, originEl?: HTMLElement) => {
      if (inFlightRef.current || isBusy) return;
      userScrolledUpRef.current = false;
      soundEffects.playSparkle();
      if (originEl) {
        triggerCrystalBurst(originEl, 'sparkle');
      }

      const userMsg: ChatMessage = {
        id: createId(),
        role: 'user',
        content: faq.question,
        isFaq: true,
        faqId: faq.id,
      };

      const nextHistory = [...messagesRef.current, userMsg];
      setMessages(nextHistory);
      setErrorInfo(null);

      const payload = nextHistory.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      void sendToGroq(payload, '');
    },
    [isBusy, sendToGroq]
  );

  const handleSendMessage = useCallback(
    (trimmed: string, honeypot = ''): boolean => {
      if (inFlightRef.current || isBusy) return false;
      userScrolledUpRef.current = false;

      const userMsg: ChatMessage = {
        id: createId(),
        role: 'user',
        content: trimmed,
      };

      const nextHistory = [...messagesRef.current, userMsg];
      setMessages(nextHistory);
      setErrorInfo(null);

      const payload = nextHistory.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      void sendToGroq(payload, honeypot);
      return true;
    },
    [isBusy, sendToGroq]
  );

  const handleRegenerate = useCallback(
    (assistantMsgId: string) => {
      if (inFlightRef.current || isBusy) return;

      const currentMessages = messagesRef.current;
      const targetIndex = currentMessages.findIndex((m) => m.id === assistantMsgId);
      if (targetIndex === -1) return;

      const precedingMessages = currentMessages.slice(0, targetIndex);
      while (
        precedingMessages.length > 0 &&
        precedingMessages[precedingMessages.length - 1].role !== 'user'
      ) {
        precedingMessages.pop();
      }
      if (precedingMessages.length === 0) return;

      userScrolledUpRef.current = false;
      soundEffects.playSend();
      setMessages(precedingMessages);
      setErrorInfo(null);

      const payload = precedingMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      void sendToGroq(payload, '');
    },
    [isBusy, sendToGroq]
  );

  const handleRetry = useCallback(() => {
    if (inFlightRef.current || isBusy || !errorInfo) return;
    userScrolledUpRef.current = false;
    soundEffects.playSend();
    void sendToGroq(errorInfo.retryPayload, errorInfo.honeypot);
  }, [errorInfo, isBusy, sendToGroq]);

  const latestAssistantId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant') return messages[i].id;
    }
    return null;
  }, [messages]);

  return (
    <>
      {/* Smooth Background Blur & Subtle Liquid Glass Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chatbox-backdrop-overlay"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[35] pointer-events-auto bg-[#081C1D]/64 backdrop-blur-md"
          />
        )}
      </AnimatePresence>

      {/* Fixed Non-Draggable Chatbox Starter Launcher */}
      <ChatLauncher
        launcherRef={launcherRef}
        isOpen={isOpen}
        onToggle={handleOpenToggle}
      />

      {/* Opened Fixed Liquid Glass Chatbox Locked Above Footer Button */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="pearl-chatbox-frame"
            ref={chatboxRef}
            data-pearl-chatbot="true"
            role="complementary"
            aria-label="Sabari’s Luna — Luna🌜"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-3 bottom-[76px] z-40 w-[min(404px,calc(100vw-24px))] h-[min(580px,calc(100dvh-140px))] sm:right-6 sm:bottom-[88px] sm:h-[min(590px,calc(100dvh-156px))]"
          >
            <motion.div
              key="pearl-chatbox-surface"
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              transition={{ duration: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="glass-orbit-border flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/40 bg-gradient-to-b from-[#081C1D]/96 via-[#081C1D]/94 to-[#EC4186]/16 text-white shadow-[0_28px_72px_-14px_rgba(8,28,29,0.72),0_0_38px_-12px_rgba(236,65,134,0.2),inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-2xl"
            >
              {/* Fixed Chatbox Header */}
              <div className="flex shrink-0 select-none items-center justify-between gap-2.5 border-b border-white/25 bg-gradient-to-r from-[#081C1D]/96 via-[#081C1D]/92 to-[#EC4186]/18 px-3.5 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/55 bg-transparent shadow-[0_0_12px_-2px_rgba(200,255,0,0.4)]">
                    <RobotMascot className="h-full w-full" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-sans text-[15.5px] font-bold leading-tight tracking-normal text-[#C8FF00]">
                      Luna🌜
                    </h2>
                    <p className="truncate text-xs leading-tight text-[#FFFFFF]/85">
                      Here for my Sabari&rsquo;s website
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    data-sfx="custom"
                    onClick={handleClearChat}
                    aria-label="Clear chat"
                    data-tooltip="Clear chat"
                    data-tooltip-pos="bottom-end"
                    className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-150 hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                  >
                    <TrashBinIcon surface="dark" tone="silver" className="h-4.5 w-4.5" />
                  </button>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    data-sfx="custom"
                    onClick={(e) => handleClose(e.currentTarget)}
                    aria-label="Close chat"
                    data-tooltip="Close chat"
                    data-tooltip-pos="bottom-end"
                    className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-150 hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                  >
                    <CloseIcon surface="dark" tone="silver" className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>

              {/* Top FAQ Section Bar with Rotating Chevron Toggle */}
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/25 bg-[#081C1D]/88 px-3.5 py-2">
                <p className="text-[13px] font-bold tracking-wide text-[#C8FF00]">
                  Frequently Asked Questions
                </p>
                <button
                  type="button"
                  data-sfx="custom"
                  onClick={handleToggleFaqSection}
                  aria-expanded={isFaqSectionOpen}
                  aria-label={isFaqSectionOpen ? 'Collapse FAQ section' : 'Expand FAQ section'}
                  data-tooltip={isFaqSectionOpen ? 'Collapse FAQ section' : 'Expand FAQ section'}
                  data-tooltip-pos="bottom-end"
                  className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-transform duration-150 hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  <ChevronDownIcon
                    surface="dark"
                    tone="silver"
                    className={`h-4 w-4 transition-transform duration-200 ease-out ${
                      isFaqSectionOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                  />
                </button>
              </div>

              {/* Scrollable FAQ + Welcome Message + Conversation History */}
              <div
                ref={scrollContainerRef}
                tabIndex={0}
                onScroll={() => {
                  const container = scrollContainerRef.current;
                  if (!container) return;
                  const distanceFromBottom =
                    container.scrollHeight - container.scrollTop - container.clientHeight;
                  userScrolledUpRef.current = distanceFromBottom > 72;
                }}
                aria-label="Chat messages and FAQ"
                className="no-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-3.5 py-3.5 text-[14.5px] focus:outline-none"
              >
                <div ref={scrollContentRef} className="space-y-3.5">
                  {/* Frequently Asked Questions (5 Original Local FAQ Items) */}
                  <FaqSection
                    isFaqSectionOpen={isFaqSectionOpen}
                    isBusy={isBusy}
                    onFaqClick={handleFaqClick}
                  />

                  {/* Friendly Welcome Message Bubble */}
                  <div className="flex items-start gap-2.5 pr-2">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/55 bg-transparent shadow-[0_0_10px_-3px_rgba(200,255,0,0.4)]">
                      <RobotMascot className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-white/30 bg-[#081C1D]/82 px-3.5 py-2.5 text-[#FFFFFF] shadow-[0_8px_22px_-10px_rgba(8,28,29,0.48),inset_0_1px_0_rgba(255,255,255,0.22)]">
                      <p className="break-words leading-relaxed">{WELCOME_MESSAGE}</p>
                    </div>
                  </div>

                  {/* Conversation History Bubbles */}
                  {messages.map((msg) => (
                    <ChatMessageBubble
                      key={msg.id}
                      msg={msg}
                      isTypingThis={typingMsgId === msg.id}
                      isLatestAssistant={msg.id === latestAssistantId}
                      isBusy={isBusy}
                      onRegenerate={handleRegenerate}
                    />
                  ))}

                  {/* Animated Thinking... Indicator (AI & FAQ) */}
                  {(isLoading || isThinking) && (
                    <div
                      aria-live="polite"
                      className="flex items-start gap-2.5"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/55 bg-transparent shadow-[0_0_10px_-3px_rgba(200,255,0,0.4)]">
                        <RobotMascot className="h-full w-full" />
                      </div>
                      <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-tl-sm border border-white/30 bg-[#081C1D]/82 px-3.5 py-2.5 text-white shadow-sm">
                        <span className="flex items-center gap-1" aria-hidden="true">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#C8FF00] [animation-delay:-0.26s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#EC4186] [animation-delay:-0.13s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#FFFFFF]" />
                        </span>
                        <span className="text-[13.5px] font-medium text-[#C8FF00]">
                          Thinking...
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Error Notice + Retry */}
                  {errorInfo && !isBusy && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#EC4186]/60 bg-[#081C1D]/88 px-3.5 py-2.5 text-[13.5px] text-[#C8FF00] shadow-sm"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircleIcon surface="dark" tone="pink" className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                        <p className="min-w-0 flex-1 leading-relaxed">{errorInfo.message}</p>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2 pl-6">
                        <button
                          type="button"
                          data-sfx="custom"
                          onClick={handleRetry}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/55 bg-[#C8FF00] px-2.5 py-1 text-xs font-semibold text-[#081C1D] transition-all hover:brightness-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                        >
                          <RefreshLoopIcon surface="light" className="h-3.5 w-3.5" />
                          <span>Retry</span>
                        </button>
                        <button
                          type="button"
                          data-sfx="custom"
                          onClick={() => {
                            soundEffects.playModalClose();
                            setErrorInfo(null);
                          }}
                          className="inline-flex items-center rounded-lg border border-white/30 bg-white/15 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-white/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Input Composer + Send / Stop Button */}
              <ChatInputForm
                isBusy={isBusy}
                clearNonce={clearNonce}
                onSendMessage={handleSendMessage}
                onStopGenerating={handleStopGenerating}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
