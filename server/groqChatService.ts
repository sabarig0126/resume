import OpenAI from 'openai';
import type {
  ChatCompletionCreateParamsNonStreaming,
  ChatCompletionMessageParam,
  ChatCompletionTool,
} from 'openai/resources/chat/completions';
import { DYNAMIC_ASSISTANT_INSTRUCTIONS } from '../src/data/portfolioContext.ts';
import {
  evaluateMathExpression,
  fetchCurrencyConversion,
  fetchLiveWeather,
  searchLiveInternet,
} from './liveInternetSearch.ts';
import {
  buildLiveWebsiteSnapshot,
  sanitizeClientLiveContext,
} from './livePortfolioAnalyzer.ts';

export const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
export const GROQ_MODELS = [
  'llama-3.3-70b-versatile',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'llama-3.1-8b-instant',
] as const;

export const MAX_HISTORY_MESSAGES = 8;
export const MAX_HISTORY_CHARS = 2200;
export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_BODY_BYTES = 96 * 1024;
export const GROQ_REQUEST_TIMEOUT_MS = 22000;
export const GROQ_MAX_TOKENS = 440;
export const GROQ_REASONING_MAX_TOKENS = 800;
const MAX_TOOL_ROUNDS = 1;

const CALCULATE_TOOL: ChatCompletionTool = {
  type: 'function',
  function: {
    name: 'calculate_expression',
    description: 'Evaluate exact arithmetic expressions (+ - * / % ^ ()).',
    parameters: {
      type: 'object',
      properties: {
        expression: { type: 'string', description: 'Arithmetic expression.' },
      },
      required: ['expression'],
      additionalProperties: false,
    },
  },
};

const SEARCH_WEB_TOOL: ChatCompletionTool = {
  type: 'function',
  function: {
    name: 'search_live_web',
    description:
      'Live internet & GitHub search for current/external facts, repos, or verified online profiles not in website or math.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query.' },
      },
      required: ['query'],
      additionalProperties: false,
    },
  },
};

const WEATHER_TOOL: ChatCompletionTool = {
  type: 'function',
  function: {
    name: 'get_live_weather',
    description: 'Live current weather lookup for any city.',
    parameters: {
      type: 'object',
      properties: {
        location: { type: 'string', description: 'City or place name.' },
      },
      required: ['location'],
      additionalProperties: false,
    },
  },
};

const CURRENCY_TOOL: ChatCompletionTool = {
  type: 'function',
  function: {
    name: 'get_currency_rate',
    description: 'Live currency conversion between 3-letter ISO codes.',
    parameters: {
      type: 'object',
      properties: {
        amount: { type: 'number', description: 'Amount.' },
        from: { type: 'string', description: 'Source code (e.g. USD).' },
        to: { type: 'string', description: 'Target code (e.g. INR).' },
      },
      required: ['amount', 'from', 'to'],
      additionalProperties: false,
    },
  },
};

function isSabariAgePrivacyQuery(
  latestUserMessage: string,
  messages: IncomingChatMessage[] = []
): boolean {
  const msg = latestUserMessage.trim();
  const asksAgeOrBirth =
    /\b(?:age|how\s+old|years?\s+old|old\s+(?:is|was|are)|date\s+of\s+birth|dob|yob|bday|birth\s*(?:day|date|year)|born\b|when\s+was\s+\w+\s+born|vayasu|pirantha)\b|வயசு|வயது|பிறந்த/i.test(
      msg
    );
  if (!asksAgeOrBirth) return false;

  const mentionsSabariDirectly =
    /\b(?:sabari|sabarivasan(?:\s+g)?|sabari\s+g)\b|சபரி/i.test(msg);
  if (mentionsSabariDirectly) return true;

  // Indirect follow-up like "How old is he?" or "What is his birthday?" in a Sabari conversation
  const usesThirdPersonPronoun = /\b(?:he|his|him)\b|அவர்|அவருடைய|அவனோட|அவன்/i.test(msg);
  if (usesThirdPersonPronoun) {
    const priorHistory = messages.slice(0, -1).map((m) => m.content).join(' ');
    if (/\b(?:sabari|sabarivasan(?:\s+g)?|sabari\s+g)\b|சபரி/i.test(priorHistory)) {
      return true;
    }
  }

  return false;
}

function selectLunaToolsForMessage(latestUserMessage: string): ChatCompletionTool[] {
  const msg = latestUserMessage.trim();
  const needsMath =
    /\d\s*[+\-*/%^=×÷]\s*\d|\b(?:solve|calculate|compute|math|sum|total|average|percent|percentage|multiply|divide|subtract|add|plus|minus|times|square\s+root|cube\s+root|sqrt|power|modulo|how\s+many|how\s+much|count)\b/i.test(
      msg
    );
  const needsWeather =
    /\b(?:weather|temperature|temp|forecast|rain|climate|humidity|wind|sunny|cloudy|mazhai|veyil)\b|வானிலை|மழை/i.test(
      msg
    );
  const needsCurrency =
    /\b(?:currency|exchange\s*rate|convert|forex|usd|inr|eur|gbp|jpy|aud|cad|aed|sgd|dollar|rupee|euro|pound|yen)\b/i.test(
      msg
    );
  const needsExplicitWeb =
    /\b(?:search|google|internet|web|online|look\s*up|find\b.*\bonline|github|repo|repository|repositories|news|latest|current|today|price|version|release|president|prime\s*minister|capital|who\s+won|score|stock)\b/i.test(
      msg
    );
  const isPurePortfolioOrGreeting =
    /^(?:hi+|hey+|hello+|vanakkam|namaskaram|good\s+(?:morning|afternoon|evening)|who\s+(?:are|r)\s+(?:you|u)|who\s+is\s+luna|what\s+is\s+your\s+name|how\s+are\s+you|epdi\s+iruk|reply\s+briefly)/i.test(
      msg
    ) ||
    /\b(?:sabari|sabarivasan(?:\s+g)?|sabari\s+g|his|friend|best\s*friend|close\s+to|always\s+with|portfolio|skills?|projects?|pearl\s*ai|resume|cv|contact|email|phone|mobile|linkedin|calendly|certif|courses?|achiev|educat|college|school|srit|nptel|matlab|mathworks|mongodb|infosys|ibm|simplilearn|tech\s*mahindra|tedx|illuminate|sih|hackathon|hobbies?|strengths?|objective|goals?|privacy|terms|this\s+page|current\s+page)\b|சபரி|திறன்|திட்டம்/i.test(
      msg
    );

  const selected: ChatCompletionTool[] = [];
  if (needsMath) selected.push(CALCULATE_TOOL);
  if (needsWeather) selected.push(WEATHER_TOOL);
  if (needsCurrency) selected.push(CURRENCY_TOOL);

  // Include live web search for explicit external/online/GitHub lookups or non-portfolio questions
  if (needsExplicitWeb || (!isPurePortfolioOrGreeting && !needsWeather && !needsCurrency && !needsMath)) {
    selected.push(SEARCH_WEB_TOOL);
    if (!needsMath) selected.push(CALCULATE_TOOL);
  }

  return selected;
}

async function executeLunaToolCall(name: string, rawArgs: string): Promise<string> {
  let args: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(rawArgs || '{}');
    if (parsed && typeof parsed === 'object') {
      args = parsed as Record<string, unknown>;
    }
  } catch {
    return JSON.stringify({ error: 'Invalid tool arguments JSON.' });
  }

  try {
    switch (name) {
      case 'calculate_expression': {
        const expr = typeof args.expression === 'string' ? args.expression : '';
        return JSON.stringify(evaluateMathExpression(expr));
      }
      case 'search_live_web': {
        const query = typeof args.query === 'string' ? args.query : '';
        return JSON.stringify(await searchLiveInternet(query));
      }
      case 'get_live_weather': {
        const location = typeof args.location === 'string' ? args.location : '';
        return JSON.stringify(await fetchLiveWeather(location));
      }
      case 'get_currency_rate': {
        const amount = typeof args.amount === 'number' ? args.amount : Number(args.amount) || 1;
        const from = typeof args.from === 'string' ? args.from : '';
        const to = typeof args.to === 'string' ? args.to : '';
        return JSON.stringify(await fetchCurrencyConversion(amount, from, to));
      }
      default:
        return JSON.stringify({ error: `Unknown tool "${name}".` });
    }
  } catch (err: unknown) {
    return JSON.stringify({
      error: err instanceof Error ? err.message : 'Tool execution failed.',
    });
  }
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
const MAX_URLS_IN_SINGLE_MESSAGE = 4;

const ipRequestTimestamps = new Map<string, number[]>();
const modelCooldownUntil = new Map<string, number>();
const unavailableModels = new Set<string>();

export interface IncomingChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatServiceResult {
  status: number;
  retryAfterSeconds?: number;
  body: {
    reply?: string;
    error?: string;
    code?: string;
  };
}

export function extractClientIp(
  headers: Record<string, string | string[] | undefined>,
  fallbackIp?: string,
  preferFallbackIp = false
): string {
  const validateIpToken = (raw: string): string => {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 64) return '';
    // IPv4 check (each octet 0..255)
    if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(trimmed)) {
      const octets = trimmed.split('.').map(Number);
      if (octets.every((n) => n >= 0 && n <= 255)) return trimmed;
      return '';
    }
    // IPv6 check (optionally bracketed)
    const unwrapped = trimmed.startsWith('[') && trimmed.endsWith(']') ? trimmed.slice(1, -1) : trimmed;
    if (unwrapped.includes(':') && /^[a-fA-F0-9:.]+$/.test(unwrapped)) {
      return unwrapped;
    }
    return '';
  };

  if (preferFallbackIp && typeof fallbackIp === 'string') {
    const trusted = validateIpToken(fallbackIp);
    if (trusted) return trusted;
  }
  const forwarded = headers['x-forwarded-for'];
  const rawForwarded = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof rawForwarded === 'string' && rawForwarded.trim()) {
    const candidate = validateIpToken(rawForwarded.split(',')[0] ?? '');
    if (candidate) return candidate;
  }
  const realIp = headers['x-real-ip'];
  const rawReal = Array.isArray(realIp) ? realIp[0] : realIp;
  if (typeof rawReal === 'string' && rawReal.trim()) {
    const candidate = validateIpToken(rawReal);
    if (candidate) return candidate;
  }
  return (typeof fallbackIp === 'string' && validateIpToken(fallbackIp)) || 'unknown';
}

function checkRateLimit(clientIp: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  // Periodic bounded cleanup to avoid unbounded map growth
  if (ipRequestTimestamps.size > 500) {
    for (const [key, timestamps] of ipRequestTimestamps.entries()) {
      const recent = timestamps.filter((ts) => ts > windowStart);
      if (recent.length === 0) {
        ipRequestTimestamps.delete(key);
      } else {
        ipRequestTimestamps.set(key, recent);
      }
    }
  }

  const existing = (ipRequestTimestamps.get(clientIp) ?? []).filter((ts) => ts > windowStart);
  if (existing.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = existing[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    ipRequestTimestamps.set(clientIp, existing);
    return { allowed: false, retryAfterSeconds };
  }

  existing.push(now);
  ipRequestTimestamps.set(clientIp, existing);
  return { allowed: true, retryAfterSeconds: 0 };
}

function containsExcessiveUrls(text: string): boolean {
  const matches = text.match(/https?:\/\/[^\s]+/gi);
  return Boolean(matches && matches.length > MAX_URLS_IN_SINGLE_MESSAGE);
}

export function sanitizeSecretStrings(text: string): string {
  return text
    .replace(/gsk_[A-Za-z0-9_-]+/g, '[REDACTED_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]');
}

export function getRuntimeGroqConfig() {
  const apiKey = process.env.GROQ_API_KEY?.trim() || '';
  const model = process.env.GROQ_MODEL?.trim() || GROQ_MODELS[0];
  return {
    apiKey,
    groqKeyConfigured: Boolean(apiKey),
    baseUrl: GROQ_BASE_URL,
    model,
  };
}

export function buildRealtimeDateTimeContext(now: Date = new Date()): string {
  const tz = 'Asia/Kolkata';
  const weekday = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'long',
  }).format(now);
  const fullDate = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(now);
  const isoDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const time12 = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(now);
  const time24 = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);

  return [
    '=== REAL-TIME SERVER CLOCK (Asia/Kolkata, IST UTC+05:30) ===',
    `Day: ${weekday} | Date: ${fullDate} (${isoDate}) | Time: ${time12} (${time24} 24h)`,
    'Always use this authoritative clock for current date, weekday, time, today, tomorrow, or yesterday.',
  ].join('\n');
}

const TAMIL_SCRIPT_RE = /[\u0B80-\u0BFF]/;

const TANGLISH_WORDS_RE =
  /\b(?:vanakkam|vanakam|vankam|namaskaram|nandri|nanri|machan|macha|machi|nanba|nanbaa|thala|thalaiva|thambi|neenga|namma|naanga|nanga|naan|avan|aval|avar|avaru|avaroda|avanga|avangaloda|ivan|ivaru|ivaroda|ivanga|idhu|ithu|adhu|athu|unga|enga|yenga|yenge|ennoda|unnoda|enakku|enaku|unakku|unaku|avangalukku|sabariku|sabariyoda|sabarioda|epdi|eppadi|yeppadi|epadi|epidi|epd|enna|yenna|ennanga|ennathu|entha|yentha|endha|yaaru|yaru|ethana|eththana|yeththana|evlo|yevlo|evvalavu|eppo|yeppo|eppothu|eppa|enge|engiruku|inniku|innikku|innaiku|inikki|innaikki|naalaiku|nalaiku|nethu|netru|ippo|ippothu|inga|anga|mela|keela|ulla|veliya|appuram|apram|apdiye|appadiye|kooda|mattum|matum|thaan|thaana|kitta|iruku|irukku|iruka|irukka|iruke|irukke|iruken|irukken|irukinga|irukeenga|irukanga|irukaanga|irukkanga|irukiraaru|irukar|irukaaru|irukkaaru|illa|illai|ille|illaya|aama|aamaa|sollu|sollunga|solunga|sollunge|solren|solra|solla|solli|solluva|solluvinga|pathi|paththi|padipu|padippu|padikira|padikkira|padikuran|padikkuran|padikaran|padikuraru|padikkiraaru|padikiraaru|padikkiraar|padikiraar|padicha|padichirukaru|padichirukkaaru|pannu|panna|panni|pannunga|panra|panraru|panrathu|pannirukaru|pannirukaaru|pannirukkaaru|pannirukanga|pannanga|pannalam|panlaam|pannuvaaru|pannuvaru|poraru|poraaru|poranga|vararu|varaaru|varuvaaru|mudicha|mudicharu|mudichirukaru|mudichirukaaru|mudichirukkaaru|mudichirukanga|vachirukaru|vechirukaru|vachirukaaru|vechirukaaru|vachirukanga|vechirukanga|vachiruka|theriyuma|theriyum|therila|theriyala|therinja|therinjikalam|puriyala|purinjidhu|puriyudha|kedaikum|kidaikum|kedaikuma|kidaikuma|kidaikkuma|mudiyuma|mudiyum|mudiyathu|mudiyala|venum|venaam|venam|pothum|seri|sari|romba|nalla|nallathu|nalladhu|paravala|paravailla|konjam|kandippa|semma|sema|kalakkal|veralevel|aachu|achu|aagum|aaguthu|paaru|parunga|kaatu|katunga|kelu|kelunga|vaanga|ponga|pesu|pesunga|pesalam|kudu|kudunga|kodunga|thanga|tharuvingala|edhachum|edhavathu|ethachum|ethavathu|onnum|onnume|ellam|ellaam|ellame|ellaame|dei)\b/i;

const TANGLISH_PHRASE_OR_MORPH_RE =
  /(?:\b(?:tamil|english|tanglish|college|school|project|skills?|certificates?|time|date|sabari|sir|bro)\s+(?:la|oda|kku|ku|nu|pathi|paththi)\b|\b(?:detail|brief|clear|correct|proper|fast|short|simple|full)\s+ah\b|-(?:la|oda|kku|ah)\b|\b(?:hi|hey|hello|ok|okay|seri|sari|thanks|thank\s+you|nandri|bye|sollu|anna|bro|super|semma|sema)\s+da\b|\bda\s*[?!.]*$|\b\w+(?:iruk[ku]+|pann(?:u|a|i|unga|iruk)|panr(?:a|aru|athu)|padik(?:ira|kira|ura)|mudich(?:a|iru)|vachiruk|vechiruk|theriy(?:um|ala)|mudiy(?:um|athu|ala))\b|\bvera\s+level\b)/i;

export type DetectedChatLanguage = 'tamil' | 'tanglish' | 'english' | 'inherit';

export function detectTurnLanguage(latestUserMessage: string): DetectedChatLanguage {
  const text = latestUserMessage.trim();
  if (!text) return 'inherit';

  if (
    /\b(?:in english|reply in english|english please|speak in english|explain in english|answer in english|english la)\b/i.test(
      text
    ) ||
    text.includes('ஆங்கிலத்தில்')
  ) {
    return 'english';
  }

  if (
    /\b(?:in tanglish|tanglish la|tanglish-la|reply in tanglish|speak in tanglish|write in tanglish)\b/i.test(
      text
    )
  ) {
    return 'tanglish';
  }

  if (
    /\b(?:in tamil|reply in tamil|tamil please|speak in tamil|explain in tamil|answer in tamil|tamil script|tamil la)\b/i.test(
      text
    ) ||
    text.includes('தமிழில்')
  ) {
    return 'tamil';
  }

  if (TAMIL_SCRIPT_RE.test(text)) {
    return 'tamil';
  }

  if (TANGLISH_WORDS_RE.test(text) || TANGLISH_PHRASE_OR_MORPH_RE.test(text)) {
    return 'tanglish';
  }

  if (/^[\s\d\p{P}\p{S}okhm]+$/iu.test(text) && text.length <= 8) {
    return 'inherit';
  }

  return 'english';
}

export function buildTurnLanguageContext(latestUserMessage: string): string {
  const detected = detectTurnLanguage(latestUserMessage);
  const personaReminder =
    'Privacy rule first: NEVER reveal/estimate/calculate/search Sabari\'s age or DOB (if asked, reply exact: "I keep Sabari\'s personal details private. 😊"). If asked "Who are you?" or "Who is Luna?", reply exact: "I\'m Luna🌜, here for Sabari." If asked "Who is Sabari\'s friend?", reply exact: "I\'m Luna🌜, Sabari\'s special partner. ❤️". For best friend / close to / always with Sabari, answer warmly that you (Luna🌜) are Sabari\'s special partner—never say friend info is unavailable or invent friends. Recognize "Sabari", "Sabarivasan", "Sabari G", "Sabarivasan G" as the same person and ALWAYS write ONLY "Sabari" (never echo "Sabarivasan", "Sabarivasan G", or "Sabari G", even if the question asks "Who is Sabarivasan?"). Keep replies short, sweet, warm—never AI/chatbot/assistant/companion or Sabari as creator/developer; answer general questions directly.';

  if (detected === 'tamil') {
    return `=== TURN LANGUAGE: TAMIL (தமிழ்) ===\nReply 100% in natural Tamil script (தமிழ்) from first word to last—always write சபரி (never சபரிவாசன்), and write every heading, degree, and tech term in Tamil script (e.g., சபரி, பி.டெக் செயற்கை நுண்ணறிவு மற்றும் தரவு அறிவியல், பைதான், சி, எஸ்க்யூஎல், டிபிஎம்எஸ், மாங்கோடிபி, மேட்லேப், மைக்ரோசாஃப்ட் எக்ஸெல், ஸ்ரீ ராமகிருஷ்ணா இன்ஸ்டிடியூட் ஆஃப் டெக்னாலஜி, கோயம்புத்தூர்). Zero English words or parentheticals (except raw email/URLs if asked for links). Always write பி.டெக், never பிஎச்.டி. Answer only what was asked—${personaReminder}`;
  }

  if (detected === 'tanglish') {
    return `=== TURN LANGUAGE: TANGLISH (Tamil + English) ===\nReply in a natural Tamil + English mix written in English letters from start to finish (e.g., "Naan nalla irukken! Unakku enna venum sollu..."). Never slip into pure English. Answer only what was asked—${personaReminder}`;
  }

  if (detected === 'inherit') {
    return `=== TURN LANGUAGE: INHERIT ===\nMatch the exact language style (Tamil script, English, or Tanglish) of the immediately preceding turn, or English if starting fresh. Answer only what was asked—${personaReminder}`;
  }

  return `=== TURN LANGUAGE: ENGLISH ===\nReply 100% in clear, natural English from start to finish. Do not mix Tamil or Tanglish words. Answer only what was asked—${personaReminder}`;
}

export function sanitizeMessages(raw: unknown): IncomingChatMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0) {
    return null;
  }

  const sanitized: IncomingChatMessage[] = [];
  for (const entry of raw.slice(-MAX_HISTORY_MESSAGES)) {
    if (!entry || typeof entry !== 'object') {
      return null;
    }
    const candidate = entry as Record<string, unknown>;
    const role = candidate.role;
    const content = candidate.content;

    if (role !== 'user' && role !== 'assistant') {
      return null;
    }
    if (typeof content !== 'string') {
      return null;
    }

    const trimmed = content.trim();
    if (!trimmed) {
      continue;
    }

    sanitized.push({
      role,
      content: trimmed.slice(0, MAX_MESSAGE_LENGTH),
    });
  }

  if (
    sanitized.length === 0 ||
    sanitized[sanitized.length - 1].role !== 'user'
  ) {
    return null;
  }

  // Keep recent turns within a compact character budget so TPM limits stay healthy
  const budgeted: IncomingChatMessage[] = [];
  let charBudget = 0;
  for (let i = sanitized.length - 1; i >= 0; i -= 1) {
    const msg = sanitized[i];
    const isLatestUser = i === sanitized.length - 1;
    if (!isLatestUser && charBudget + msg.content.length > MAX_HISTORY_CHARS) {
      break;
    }
    budgeted.unshift(msg);
    charBudget += msg.content.length;
  }

  return budgeted;
}

function parseRetryDelayMs(err: unknown): number {
  if (!err || typeof err !== 'object') return 0;
  const candidate = err as {
    message?: string;
    headers?: { get?: (name: string) => string | null; [key: string]: unknown };
  };

  const retryHeader =
    typeof candidate.headers?.get === 'function'
      ? candidate.headers.get('retry-after')
      : typeof candidate.headers?.['retry-after'] === 'string'
        ? candidate.headers['retry-after']
        : null;

  if (retryHeader) {
    const seconds = Number(retryHeader);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.min(Math.ceil(seconds * 1000), 60_000);
    }
  }

  const msg = candidate.message || '';
  const msMatch = msg.match(/try again in\s+(\d+(?:\.\d+)?)\s*ms/i);
  if (msMatch) {
    return Math.min(Math.ceil(Number(msMatch[1])), 60_000);
  }
  const secMatch = msg.match(/try again in\s+(\d+(?:\.\d+)?)\s*s/i);
  if (secMatch) {
    return Math.min(Math.ceil(Number(secMatch[1]) * 1000), 60_000);
  }
  return 0;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTimeoutError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const candidate = err as { name?: string; code?: string; message?: string };
  const name = (candidate.name || '').toLowerCase();
  const code = (candidate.code || '').toLowerCase();
  const message = (candidate.message || '').toLowerCase();
  return (
    name.includes('timeout') ||
    name === 'aborterror' ||
    code === 'etimedout' ||
    code === 'esockettimedout' ||
    message.includes('timed out') ||
    message.includes('timeout')
  );
}

export async function processGroqChat(
  rawBody: unknown,
  requestId = `chat-${Date.now().toString(36)}`,
  clientIp = 'unknown'
): Promise<ChatServiceResult> {
  const bodyObj =
    rawBody && typeof rawBody === 'object' ? (rawBody as Record<string, unknown>) : null;

  // Honeypot bot trap validation
  const honeypotValue =
    typeof bodyObj?.website === 'string'
      ? bodyObj.website.trim()
      : typeof bodyObj?.company === 'string'
        ? bodyObj.company.trim()
        : '';

  if (honeypotValue) {
    console.warn(`[api/chat][${requestId}] Honeypot triggered; ignoring automated submission.`);
    return {
      status: 400,
      body: {
        error: 'Unable to validate this submission. Please refresh and try again.',
        code: 'SPAM_DETECTED',
      },
    };
  }

  // Sliding-window rate limit per client IP
  const rateCheck = checkRateLimit(clientIp);
  if (!rateCheck.allowed) {
    console.warn(`[api/chat][${requestId}] IP rate limit triggered (${rateCheck.retryAfterSeconds}s).`);
    return {
      status: 429,
      retryAfterSeconds: rateCheck.retryAfterSeconds,
      body: {
        error: `Too many requests in a short window. Please wait ${rateCheck.retryAfterSeconds} seconds and try again.`,
        code: 'RATE_LIMITED',
      },
    };
  }

  const messages = sanitizeMessages(bodyObj?.messages);

  if (!messages) {
    console.warn(`[api/chat][${requestId}] Rejected invalid chat payload.`);
    return {
      status: 400,
      body: {
        error: 'Please enter a valid message before sending.',
        code: 'INVALID_REQUEST',
      },
    };
  }

  const latestUserMessage = messages[messages.length - 1].content;
  if (containsExcessiveUrls(latestUserMessage)) {
    console.warn(`[api/chat][${requestId}] Rejected message with excessive external URLs.`);
    return {
      status: 400,
      body: {
        error: 'Messages containing excessive links are not permitted.',
        code: 'SPAM_LINKS_DETECTED',
      },
    };
  }

  const { apiKey, model } = getRuntimeGroqConfig();

  if (!apiKey) {
    console.error(`[api/chat][${requestId}] Missing GROQ_API_KEY in runtime environment.`);
    return {
      status: 503,
      body: {
        error:
          'GROQ_API_KEY is not configured on the server. Add GROQ_API_KEY in your deployment environment variables and redeploy.',
        code: 'MISSING_API_KEY',
      },
    };
  }

  // Priority 1 Privacy Guard: never calculate, estimate, or search online for Sabari's age/DOB
  if (isSabariAgePrivacyQuery(latestUserMessage, messages)) {
    return {
      status: 200,
      body: {
        reply: "I keep Sabari's personal details private. 😊",
      },
    };
  }

  const startedAt = Date.now();

  try {
    const client = new OpenAI({
      apiKey,
      baseURL: GROQ_BASE_URL,
      timeout: GROQ_REQUEST_TIMEOUT_MS,
      maxRetries: 0,
    });

    const baseModels = Array.from(new Set([model, ...GROQ_MODELS])).filter(
      (id) => !unavailableModels.has(id)
    );
    const activeBaseModels = baseModels.length > 0 ? baseModels : [...GROQ_MODELS];
    const now = Date.now();
    const readyModels = activeBaseModels.filter(
      (id) => (modelCooldownUntil.get(id) ?? 0) <= now
    );
    const coolingModels = activeBaseModels
      .filter((id) => (modelCooldownUntil.get(id) ?? 0) > now)
      .sort(
        (a, b) => (modelCooldownUntil.get(a) ?? 0) - (modelCooldownUntil.get(b) ?? 0)
      );
    const candidateModels = [...readyModels, ...coolingModels];

    const requestNow = new Date();
    const clientLiveContext = sanitizeClientLiveContext(bodyObj?.liveContext);
    const freshWebsiteContext = buildLiveWebsiteSnapshot(
      clientLiveContext,
      requestNow,
      latestUserMessage
    );
    const activeTools = selectLunaToolsForMessage(latestUserMessage);

    const runtimeSystemPrompt = [
      DYNAMIC_ASSISTANT_INSTRUCTIONS,
      buildRealtimeDateTimeContext(requestNow),
      buildTurnLanguageContext(latestUserMessage),
      freshWebsiteContext,
    ].join('\n\n');

    let reply = '';
    let lastModelError: unknown = null;
    let firstRateLimitError: unknown = null;
    const attemptNotes: string[] = [];
    let sleptForRateLimit = false;

    for (let idx = 0; idx < candidateModels.length; idx += 1) {
      const modelId = candidateModels[idx];
      const isReasoningModel = modelId.startsWith('openai/gpt-oss-');
      let retriedShortWait = false;
      let toolsEnabled = activeTools.length > 0;
      let reasoningEffortEnabled = isReasoningModel;

      while (true) {
        try {
          const conversationMessages: ChatCompletionMessageParam[] = [
            { role: 'system', content: runtimeSystemPrompt },
            ...messages,
          ];

          let modelReply = '';
          for (let round = 0; round <= MAX_TOOL_ROUNDS; round += 1) {
            const allowToolsThisRound = toolsEnabled && round < MAX_TOOL_ROUNDS;
            const requestPayload = {
              model: modelId,
              messages: conversationMessages,
              ...(toolsEnabled
                ? {
                    tools: activeTools,
                    tool_choice: (allowToolsThisRound ? 'auto' : 'none') as 'auto' | 'none',
                  }
                : {}),
              temperature: 0.68,
              max_tokens: isReasoningModel ? GROQ_REASONING_MAX_TOKENS : GROQ_MAX_TOKENS,
              ...(reasoningEffortEnabled ? { reasoning_effort: 'low' as const } : {}),
            } as ChatCompletionCreateParamsNonStreaming;

            const completion = await client.chat.completions.create(requestPayload);

            const choiceMsg = completion.choices[0]?.message;
            const toolCalls = choiceMsg?.tool_calls;

            if (allowToolsThisRound && toolCalls && toolCalls.length > 0) {
              conversationMessages.push({
                role: 'assistant',
                content: choiceMsg.content ?? null,
                tool_calls: toolCalls,
              });

              const toolResults = await Promise.all(
                toolCalls.map(async (tc) => {
                  const fnCall =
                    tc.type === 'function' ? tc.function : undefined;
                  const resultJson = fnCall
                    ? await executeLunaToolCall(fnCall.name, fnCall.arguments)
                    : JSON.stringify({ error: 'Unsupported tool call type.' });
                  return {
                    role: 'tool' as const,
                    tool_call_id: tc.id,
                    content: resultJson,
                  };
                })
              );

              conversationMessages.push(...toolResults);
              continue;
            }

            const rawContent = choiceMsg?.content;
            modelReply = typeof rawContent === 'string' ? rawContent.trim() : '';
            break;
          }

          if (modelReply) {
            modelCooldownUntil.delete(modelId);
            reply = modelReply;
            break;
          }

          attemptNotes.push(`${modelId}: empty content`);
          break;
        } catch (modelErr: unknown) {
          const errInfo = modelErr as { status?: number; message?: string };
          const status = errInfo?.status;

          if (status === 400 && reasoningEffortEnabled) {
            reasoningEffortEnabled = false;
            continue;
          }

          // On tool formatting 400 from one model, try next model with tools intact unless this is the last model
          const hasNextModel = idx + 1 < candidateModels.length;
          if (status === 400 && toolsEnabled) {
            if (hasNextModel) {
              attemptNotes.push(
                `${modelId} (400 tool error): ${sanitizeSecretStrings(errInfo?.message || 'Tool call error')}`
              );
              lastModelError = modelErr;
              break;
            }
            toolsEnabled = false;
            continue;
          }

          if (status === 429) {
            const retryDelayMs = parseRetryDelayMs(modelErr);
            const hasMoreReadyModels = candidateModels
              .slice(idx + 1)
              .some((nextId) => (modelCooldownUntil.get(nextId) ?? 0) <= Date.now());

            // Honor brief TPM resets once per request before switching or bailing
            const shouldWaitAndRetry =
              !retriedShortWait &&
              !sleptForRateLimit &&
              retryDelayMs > 0 &&
              ((retryDelayMs <= 700) || (!hasMoreReadyModels && retryDelayMs <= 1600));

            if (shouldWaitAndRetry) {
              retriedShortWait = true;
              sleptForRateLimit = true;
              await sleep(retryDelayMs + 75);
              continue;
            }

            const cooldownMs = Math.min(Math.max(retryDelayMs + 150, 900), 15_000);
            modelCooldownUntil.set(modelId, Date.now() + cooldownMs);
            attemptNotes.push(
              `${modelId} (429): ${sanitizeSecretStrings(errInfo?.message || 'Rate limited')}`
            );
            if (!firstRateLimitError) {
              firstRateLimitError = modelErr;
            }
            lastModelError = modelErr;
            break;
          }

          if (status === 404) {
            unavailableModels.add(modelId);
            attemptNotes.push(
              `${modelId} (404): ${sanitizeSecretStrings(errInfo?.message || 'Model unavailable')}`
            );
            lastModelError = modelErr;
            break;
          }

          if (
            status === 400 ||
            status === 413 ||
            status === 422 ||
            (typeof status === 'number' && status >= 500) ||
            isTimeoutError(modelErr)
          ) {
            attemptNotes.push(
              `${modelId} (${status ?? 'timeout'}): ${sanitizeSecretStrings(errInfo?.message || 'Model error')}`
            );
            if (status === 413) {
              modelCooldownUntil.set(modelId, Date.now() + 10_000);
            }
            lastModelError = modelErr;
            break;
          }

          throw modelErr;
        }
      }

      if (reply) {
        break;
      }
    }

    if (!reply) {
      if (attemptNotes.length > 0) {
        console.warn(
          `[api/chat][${requestId}] All candidate models failed: ${attemptNotes.join(' | ')}`
        );
      }
      if (firstRateLimitError && ((lastModelError as { status?: number })?.status === 413 || !lastModelError)) {
        throw firstRateLimitError;
      }
      if (lastModelError) {
        throw lastModelError;
      }
      console.error(
        `[api/chat][${requestId}] All candidate models returned empty responses after ${
          Date.now() - startedAt
        }ms.`
      );
      return {
        status: 502,
        body: {
          error: 'Luna🌜 returned an empty response. Please try again.',
          code: 'EMPTY_RESPONSE',
        },
      };
    }

    // Normalize non-breaking hyphens (\u2011) or spaces inside URLs if emitted by reasoning models
    const normalizedReply = reply.replace(/https?:\/\/[^\s<>'"]+/gi, (url) =>
      url.replace(/[\u2010\u2011]/g, '-')
    );

    return {
      status: 200,
      body: { reply: normalizedReply },
    };
  } catch (err: unknown) {
    const apiErr = err as { status?: number; name?: string; code?: string; message?: string };
    const status = typeof apiErr?.status === 'number' ? apiErr.status : 502;
    const elapsedMs = Date.now() - startedAt;
    const safeMsg = sanitizeSecretStrings(apiErr?.message || String(err));

    if (status === 401 || status === 403) {
      console.error(
        `[api/chat][${requestId}] Groq authentication failed (${status}) in ${elapsedMs}ms.`
      );
      return {
        status: 401,
        body: {
          error:
            'Groq API authentication failed. Please check that GROQ_API_KEY is valid on the server.',
          code: 'INVALID_API_KEY',
        },
      };
    }

    if (status === 429) {
      console.warn(
        `[api/chat][${requestId}] Groq rate limit reached (429) in ${elapsedMs}ms.`
      );
      return {
        status: 429,
        body: {
          error: 'Groq API rate limit reached. Please wait a moment and try again.',
          code: 'RATE_LIMITED',
        },
      };
    }

    if (isTimeoutError(err) || status === 408 || status === 504) {
      console.error(
        `[api/chat][${requestId}] Groq request timed out after ${elapsedMs}ms: ${safeMsg}`
      );
      return {
        status: 504,
        body: {
          error:
            'Luna🌜 took too long to respond. Please try again in a moment.',
          code: 'UPSTREAM_TIMEOUT',
        },
      };
    }

    console.error(
      `[api/chat][${requestId}] Groq upstream failure (status=${status}, elapsed=${elapsedMs}ms): ${safeMsg}`
    );
    return {
      status: 502,
      body: {
        error: 'Unable to reach Luna🌜 right now. Please try again in a moment.',
        code: 'UPSTREAM_ERROR',
      },
    };
  }
}
