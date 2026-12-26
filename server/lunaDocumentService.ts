import OpenAI from 'openai';
import {
  GROQ_MODELS,
  buildRealtimeDateTimeContext,
  getRuntimeGroqConfig,
  sanitizeSecretStrings,
} from './groqChatService.ts';
import { buildLiveWebsiteSnapshot } from './livePortfolioAnalyzer.ts';

export type DocumentType = 'resume' | 'portfolio';

export interface DocumentServiceResult {
  status: number;
  retryAfterSeconds?: number;
  body: {
    ok: boolean;
    documentType?: DocumentType;
    generatedAtIst?: string;
    engineLabel?: string;
    modelUsed?: string;
    content?: unknown;
    error?: string;
    code?: string;
  };
}

const DOC_RATE_LIMIT_WINDOW_MS = 60_000;
const DOC_RATE_LIMIT_MAX_REQUESTS = 8;
const DOC_REQUEST_TIMEOUT_MS = 45_000;
const docIpTimestamps = new Map<string, number[]>();
const unavailableDocModels = new Set<string>();

function checkDocRateLimit(clientIp: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - DOC_RATE_LIMIT_WINDOW_MS;
  if (docIpTimestamps.size > 300) {
    for (const [key, list] of docIpTimestamps.entries()) {
      const kept = list.filter((t) => t > windowStart);
      if (kept.length === 0) docIpTimestamps.delete(key);
      else docIpTimestamps.set(key, kept);
    }
  }
  const existing = (docIpTimestamps.get(clientIp) ?? []).filter((t) => t > windowStart);
  if (existing.length >= DOC_RATE_LIMIT_MAX_REQUESTS) {
    const oldest = existing[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + DOC_RATE_LIMIT_WINDOW_MS - now) / 1000));
    docIpTimestamps.set(clientIp, existing);
    return { allowed: false, retryAfterSeconds };
  }
  existing.push(now);
  docIpTimestamps.set(clientIp, existing);
  return { allowed: true, retryAfterSeconds: 0 };
}

function formatIstNow(date: Date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date);
    return `${formatted.replace(/\bam\b/i, 'AM').replace(/\bpm\b/i, 'PM')} IST`;
  } catch {
    return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
  }
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\u2011/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function cleanStringArray(val: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(val)) return [];
  const out: string[] = [];
  for (const entry of val) {
    const cleaned = cleanText(entry, maxLen);
    if (cleaned) out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

function extractJsonObject(raw: string): unknown {
  let text = raw.trim();
  // Strip accidental markdown fences
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    text = fenced[1].trim();
  }
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('Model did not return a JSON object.');
  }
  return JSON.parse(text.slice(firstBrace, lastBrace + 1));
}

function sanitizeSourceRecord(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const serialized = JSON.stringify(raw);
  if (serialized.length > 48_000) return null;
  return raw as Record<string, unknown>;
}

function buildResumePrompt(sourceJson: string, liveSnapshot: string, nowIst: string): string {
  return [
    'You are Luna AI generating the latest professional Resume content strictly from verified portfolio data.',
    `Current IST Timestamp: ${nowIst}`,
    '',
    'STRICT ACCURACY RULES (NON-NEGOTIABLE):',
    '- Use ONLY facts explicitly present in the VERIFIED SOURCE DATA and LIVE WEBSITE SNAPSHOT below.',
    '- NEVER invent dates, marks, percentages, internships, work experience, job titles, companies, certificates, technologies, metrics, or project results.',
    '- If there is NO verified work/internship experience in the source, set "relevantExperience" to [].',
    '- Improve grammar, clarity, conciseness, and professional phrasing. Remove repetition and lengthy filler.',
    '- Return ONLY a single valid JSON object (no markdown fences, no commentary).',
    '',
    'REQUIRED JSON SCHEMA:',
    '{',
    '  "professionalSummary": "Concise 2-3 sentence professional summary grounded strictly in actual profile.",',
    '  "stats": [{"value": "exact string from source", "label": "concise label"}],',
    '  "education": [{"title": "string", "institution": "string", "score": "string"}],',
    '  "technicalSkills": [{"category": "string", "items": "string"}],',
    '  "projects": [{"title": "string", "subtitle": "string", "status": "string", "tech": "string", "summary": "1-2 concise professional sentences", "highlights": ["concise bullet", "concise bullet"]}],',
    '  "certifications": [{"provider": "string", "category": "string", "summary": "concise summary of verified courses"}],',
    '  "achievements": [{"title": "string", "detail": "concise professional detail"}],',
    '  "relevantExperience": [],',
    '  "academicSubjects": ["string"],',
    '  "softSkills": ["string"],',
    '  "strengths": ["string"],',
    '  "interests": ["string"],',
    '  "hobbies": ["string"],',
    '  "quote": "concise learning philosophy grounded in profile"',
    '}',
    '',
    'VERIFIED SOURCE DATA:',
    sourceJson,
    '',
    'LIVE WEBSITE SNAPSHOT:',
    liveSnapshot.slice(0, 6500),
  ].join('\n');
}

const PORTFOLIO_SLIDE_SPECS: ReadonlyArray<string> = [
  '1. layout: "cover" — Title Cover (include kpis[4] and callout)',
  '2. layout: "about" — Introduction / About Me (bulletsLeft[2..3] + cards[1] Personal Details)',
  '3. layout: "objective" — Career Objective (callout + cards[1] Core Focus Pillars)',
  '4. layout: "education" — Education (cards[2]: Undergraduate Education, School Education)',
  '5. layout: "skills-grid" — Technical Skills (cards[4]: languages, databases, tools, knowledge)',
  '6. layout: "two-col-list" — Soft Skills & Work Ethic (headingLeft, headingRight, bulletsLeft[4], bulletsRight[4])',
  '7. layout: "numbered-grid" — Areas of Interest & Learning Focus (bulletsLeft[8] formatted like "01  Artificial Intelligence")',
  '8. layout: "subjects" — Academic Learning & Coursework (bulletsLeft[8] + callout Learning Goal)',
  '9. layout: "certs-1" — Certifications & Technical Courses Part 1 (cards[3]: NPTEL, IBM, MathWorks MATLAB)',
  '10. layout: "certs-2" — Certifications & Data Specializations Part 2 (cards[3]: Infosys Python/DS, Databases/Systems/Cybersecurity, MathWorks Data Analysis)',
  '11. layout: "achievements" — Project Overview, Main Features, Objectives & Implementation (cards[6]: dedicated project-specific cards covering Pearl AI overview/features/implementation and AGAMPANI objectives/technologies/future scope from verified source only)',
  '12. layout: "two-col-list" — Achievements, Hackathons & Personal Strengths (headingLeft: "Achievements & Participation", headingRight: "Strengths & Future Scope", bulletsLeft[5..6], bulletsRight[5..6])',
  '13. layout: "contact" — Thank You & Contact Information (cards[1] Contact Details + callout Institution)',
];

function buildPortfolioChunkPrompt(
  sourceJson: string,
  liveSnapshot: string,
  nowIst: string,
  startNum: number,
  endNum: number
): string {
  const expectedCount = endNum - startNum + 1;
  const specs = PORTFOLIO_SLIDE_SPECS.slice(startNum - 1, endNum);
  return [
    `You are Luna AI generating concise, slide-ready JSON content for slides ${startNum} through ${endNum} (EXACTLY ${expectedCount} slides) of a 13-slide Portfolio PowerPoint presentation.`,
    `Current IST Timestamp: ${nowIst}`,
    '',
    'STRICT ACCURACY RULES (NON-NEGOTIABLE):',
    '- Use ONLY facts explicitly present in the VERIFIED SOURCE DATA and LIVE WEBSITE SNAPSHOT below.',
    '- NEVER invent dates, marks, percentages, certificates, technologies, user metrics, or unverified features.',
    '- For projects without documented tech stacks (such as TN CRIX if listed as Details Pending), do NOT invent technologies.',
    '- Generate project-specific, insightful presentation wording (avoid repeating generic descriptions).',
    '- Keep every bullet crisp and readable for a 16:9 presentation slide.',
    `- You MUST return EXACTLY ${expectedCount} objects in the "slides" array, numbered ${startNum} to ${endNum} in order. Do NOT merge or skip any slide.`,
    '- Return ONLY a single valid JSON object (no markdown fences, no commentary).',
    '',
    `EXACT ${expectedCount} SLIDES TO GENERATE:`,
    ...specs,
    '',
    'REQUIRED JSON SCHEMA:',
    '{',
    '  "slides": [',
    '    {',
    `      "number": ${startNum},`,
    '      "sectionTag": "UPPERCASE SHORT LABEL",',
    '      "title": "Concise slide title",',
    '      "subtitle": "Concise subtitle",',
    '      "layout": "cover",',
    '      "headingLeft": "optional",',
    '      "headingRight": "optional",',
    '      "bulletsLeft": ["optional"],',
    '      "bulletsRight": ["optional"],',
    '      "cards": [{"heading": "string", "lines": ["string"], "accent": "indigo"}],',
    '      "callout": {"label": "string", "text": "string"},',
    '      "kpis": [{"value": "string", "label": "string"}]',
    '    }',
    '  ]',
    '}',
    '',
    'VERIFIED SOURCE DATA:',
    sourceJson,
    '',
    'LIVE WEBSITE SNAPSHOT:',
    liveSnapshot.slice(0, 4800),
  ].join('\n');
}

function validateResumeOutput(parsed: unknown, source: Record<string, unknown>) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('AI returned an invalid Resume structure.');
  }
  const obj = parsed as Record<string, unknown>;
  const professionalSummary = cleanText(obj.professionalSummary, 600);
  if (!professionalSummary || professionalSummary.length < 30) {
    throw new Error('AI Resume output is missing a valid professional summary.');
  }

  const education = Array.isArray(obj.education)
    ? obj.education
        .map((item) => {
          const e = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          return {
            title: cleanText(e.title, 120),
            institution: cleanText(e.institution, 160),
            score: cleanText(e.score, 40),
          };
        })
        .filter((e) => e.title && e.institution)
        .slice(0, 6)
    : [];

  const technicalSkills = Array.isArray(obj.technicalSkills)
    ? obj.technicalSkills
        .map((item) => {
          const s = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          const itemsStr = Array.isArray(s.items)
            ? cleanStringArray(s.items, 12, 80).join(' · ')
            : cleanText(s.items, 260);
          return {
            category: cleanText(s.category, 80),
            items: itemsStr,
          };
        })
        .filter((s) => s.category && s.items)
        .slice(0, 8)
    : [];

  const projects = Array.isArray(obj.projects)
    ? obj.projects
        .map((item) => {
          const p = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          return {
            title: cleanText(p.title, 100),
            subtitle: cleanText(p.subtitle, 120),
            status: cleanText(p.status, 60),
            tech: cleanText(p.tech, 240),
            summary: cleanText(p.summary, 320),
            highlights: cleanStringArray(p.highlights, 4, 150),
          };
        })
        .filter((p) => p.title && p.summary)
        .slice(0, 6)
    : [];

  const certifications = Array.isArray(obj.certifications)
    ? obj.certifications
        .map((item) => {
          const c = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          return {
            provider: cleanText(c.provider, 110),
            category: cleanText(c.category, 80),
            summary: cleanText(c.summary, 360),
          };
        })
        .filter((c) => c.provider && c.summary)
        .slice(0, 10)
    : [];

  const achievements = Array.isArray(obj.achievements)
    ? obj.achievements
        .map((item) => {
          const a = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          return {
            title: cleanText(a.title, 120),
            detail: cleanText(a.detail, 240),
          };
        })
        .filter((a) => a.title && a.detail)
        .slice(0, 8)
    : [];

  const stats = Array.isArray(obj.stats)
    ? obj.stats
        .map((item) => {
          const st = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          return {
            value: cleanText(st.value, 24),
            label: cleanText(st.label, 60),
          };
        })
        .filter((st) => st.value && st.label)
        .slice(0, 4)
    : [];

  if (education.length === 0 || technicalSkills.length === 0 || projects.length === 0) {
    throw new Error('AI Resume output missed required sections (education, skills, or projects).');
  }

  // Only allow relevantExperience when the verified source explicitly includes experience entries
  const sourceHasExperience =
    Array.isArray(source.relevantExperience) && source.relevantExperience.length > 0;
  const relevantExperience =
    sourceHasExperience && Array.isArray(obj.relevantExperience)
      ? obj.relevantExperience
          .map((item) => {
            const exp = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
            return {
              role: cleanText(exp.role, 100),
              organization: cleanText(exp.organization, 120),
              period: cleanText(exp.period, 60),
              highlights: cleanStringArray(exp.highlights, 4, 150),
            };
          })
          .filter((exp) => exp.role && exp.organization)
          .slice(0, 5)
      : [];

  return {
    professionalSummary,
    stats,
    education,
    technicalSkills,
    projects,
    certifications,
    achievements,
    relevantExperience,
    academicSubjects: cleanStringArray(obj.academicSubjects, 12, 90),
    softSkills: cleanStringArray(obj.softSkills, 12, 60),
    strengths: cleanStringArray(obj.strengths, 10, 60),
    interests: cleanStringArray(obj.interests, 12, 60),
    hobbies: cleanStringArray(obj.hobbies, 10, 60),
    quote: cleanText(obj.quote, 220),
  };
}

const ALLOWED_SLIDE_LAYOUTS = new Set([
  'cover',
  'about',
  'objective',
  'education',
  'skills-grid',
  'two-col-list',
  'numbered-grid',
  'subjects',
  'certs-1',
  'certs-2',
  'achievements',
  'contact',
]);

function validateSlideSlice(parsed: unknown, expectedCount: number, startNumber: number) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('AI returned an invalid Portfolio slide structure.');
  }
  const obj = parsed as Record<string, unknown>;
  if (!Array.isArray(obj.slides) || obj.slides.length !== expectedCount) {
    throw new Error(
      `Expected ${expectedCount} slides (${startNumber}-${startNumber + expectedCount - 1}), received ${Array.isArray(obj.slides) ? obj.slides.length : 0}.`
    );
  }

  return obj.slides.map((rawSlide, offset) => {
    const number = startNumber + offset;
    const s = (rawSlide && typeof rawSlide === 'object' ? rawSlide : {}) as Record<string, unknown>;
    const title = cleanText(s.title, 90);
    if (!title) {
      throw new Error(`Slide ${number} is missing a title.`);
    }
    const rawLayout = cleanText(s.layout, 40);
    const layout = ALLOWED_SLIDE_LAYOUTS.has(rawLayout) ? rawLayout : 'two-col-list';

    const cards = Array.isArray(s.cards)
      ? s.cards
          .map((rawCard, cIdx) => {
            const c = (rawCard && typeof rawCard === 'object' ? rawCard : {}) as Record<string, unknown>;
            return {
              heading: cleanText(c.heading, 90),
              lines: cleanStringArray(c.lines, 12, 160),
              accent: c.accent === 'cyan' || (c.accent !== 'indigo' && cIdx % 2 === 1) ? 'cyan' : 'indigo',
            };
          })
          .filter((c) => c.heading && c.lines.length > 0)
          .slice(0, 6)
      : undefined;

    const kpis = Array.isArray(s.kpis)
      ? s.kpis
          .map((rawKpi) => {
            const k = (rawKpi && typeof rawKpi === 'object' ? rawKpi : {}) as Record<string, unknown>;
            return {
              value: cleanText(k.value, 24),
              label: cleanText(k.label, 50),
            };
          })
          .filter((k) => k.value && k.label)
          .slice(0, 4)
      : undefined;

    const rawCallout =
      s.callout && typeof s.callout === 'object' && !Array.isArray(s.callout)
        ? (s.callout as Record<string, unknown>)
        : null;
    const callout =
      rawCallout && cleanText(rawCallout.label, 60) && cleanText(rawCallout.text, 280)
        ? {
            label: cleanText(rawCallout.label, 60),
            text: cleanText(rawCallout.text, 280),
          }
        : undefined;

    return {
      number,
      sectionTag: cleanText(s.sectionTag, 70) || `SLIDE ${String(number).padStart(2, '0')}`,
      title,
      subtitle: cleanText(s.subtitle, 130) || undefined,
      layout,
      headingLeft: cleanText(s.headingLeft, 70) || undefined,
      headingRight: cleanText(s.headingRight, 70) || undefined,
      bulletsLeft: cleanStringArray(s.bulletsLeft, 10, 180),
      bulletsRight: cleanStringArray(s.bulletsRight, 10, 180),
      cards: cards && cards.length > 0 ? cards : undefined,
      callout,
      kpis: kpis && kpis.length > 0 ? kpis : undefined,
    };
  });
}

function isModelUnavailableError(msg: string): boolean {
  return /\b404\b|does not exist|do not have access/i.test(msg);
}

function isJsonValidationError(msg: string): boolean {
  return /failed to validate json|json_validate_failed|\b400\b/i.test(msg);
}

async function callModelForJson(
  client: OpenAI,
  model: string,
  systemContent: string,
  userPrompt: string,
  maxTokens: number
): Promise<unknown> {
  const attempt = async (useStrictJsonMode: boolean) => {
    const completion = await client.chat.completions.create({
      model,
      temperature: 0.2,
      max_tokens: maxTokens,
      ...(useStrictJsonMode ? { response_format: { type: 'json_object' as const } } : {}),
      messages: [
        { role: 'system', content: systemContent },
        { role: 'user', content: userPrompt },
      ],
    });
    const rawText = completion.choices[0]?.message?.content ?? '';
    if (!rawText.trim()) {
      throw new Error(`Model ${model} returned an empty response.`);
    }
    return extractJsonObject(rawText);
  };

  try {
    return await attempt(true);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (isJsonValidationError(msg) && !isModelUnavailableError(msg)) {
      return await attempt(false);
    }
    throw err;
  }
}

export async function processLunaDocumentGeneration(
  rawBody: unknown,
  requestId: string,
  clientIp: string
): Promise<DocumentServiceResult> {
  const rate = checkDocRateLimit(clientIp);
  if (!rate.allowed) {
    return {
      status: 429,
      retryAfterSeconds: rate.retryAfterSeconds,
      body: {
        ok: false,
        error: `Too many document generation requests. Please wait ${rate.retryAfterSeconds}s and try again.`,
        code: 'RATE_LIMITED',
      },
    };
  }

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      status: 400,
      body: { ok: false, error: 'Invalid request body.', code: 'INVALID_BODY' },
    };
  }

  const body = rawBody as Record<string, unknown>;
  const documentType = body.documentType;
  if (documentType !== 'resume' && documentType !== 'portfolio') {
    return {
      status: 400,
      body: {
        ok: false,
        error: 'documentType must be either "resume" or "portfolio".',
        code: 'INVALID_DOCUMENT_TYPE',
      },
    };
  }

  const source = sanitizeSourceRecord(body.sourceData);
  if (!source) {
    return {
      status: 400,
      body: {
        ok: false,
        error: 'Valid latest verified sourceData is required.',
        code: 'MISSING_SOURCE_DATA',
      },
    };
  }

  const { apiKey, baseUrl, model: configuredModel } = getRuntimeGroqConfig();
  if (!apiKey) {
    return {
      status: 503,
      body: {
        ok: false,
        error: 'Luna AI backend is not configured (missing GROQ_API_KEY). Cannot generate dynamic AI content.',
        code: 'AI_NOT_CONFIGURED',
      },
    };
  }

  const now = new Date();
  const nowIst = formatIstNow(now);
  const liveSnapshot = buildLiveWebsiteSnapshot(
    null,
    now,
    documentType === 'resume'
      ? 'resume education skills projects achievements list all certificates and count'
      : 'portfolio presentation 13 slides projects pearl ai agampani tn crix achievements list all certificates'
  );
  const sourceJson = JSON.stringify(source);
  const systemContent = `${buildRealtimeDateTimeContext(now)}\nYou are Luna AI, producing strictly factual, schema-valid JSON document content from verified portfolio data only. Never invent facts, marks, dates, experience, certificates, or technologies.`;

  const candidateModels = Array.from(
    new Set([configuredModel, ...GROQ_MODELS].filter((m) => Boolean(m) && !unavailableDocModels.has(m)))
  );

  const client = new OpenAI({
    apiKey,
    baseURL: baseUrl,
    timeout: DOC_REQUEST_TIMEOUT_MS,
  });

  let lastError = 'AI generation failed.';

  for (const model of candidateModels) {
    if (unavailableDocModels.has(model)) continue;
    try {
      if (documentType === 'resume') {
        const prompt = buildResumePrompt(sourceJson, liveSnapshot, nowIst);
        const parsed = await callModelForJson(client, model, systemContent, prompt, 4096);
        const validated = validateResumeOutput(parsed, source);
        return {
          status: 200,
          body: {
            ok: true,
            documentType,
            generatedAtIst: nowIst,
            engineLabel: 'Luna AI',
            modelUsed: model,
            content: validated,
          },
        };
      }

      // Portfolio: generate in 2 compact parallel chunks (Slides 1..7 and 8..13) for rock-solid 13-slide completeness
      const promptPartA = buildPortfolioChunkPrompt(sourceJson, liveSnapshot, nowIst, 1, 7);
      const promptPartB = buildPortfolioChunkPrompt(sourceJson, liveSnapshot, nowIst, 8, 13);

      const generateSlice = async (prompt: string, expectedCount: number, startNum: number) => {
        const parsed = await callModelForJson(client, model, systemContent, prompt, 4096);
        try {
          return validateSlideSlice(parsed, expectedCount, startNum);
        } catch (sliceErr) {
          const retryPrompt = `${prompt}\n\nCORRECTION: Your previous reply failed validation (${sliceErr instanceof Error ? sliceErr.message : String(sliceErr)}). Return ALL ${expectedCount} slides numbered ${startNum}..${startNum + expectedCount - 1}.`;
          const retryParsed = await callModelForJson(client, model, systemContent, retryPrompt, 4500);
          return validateSlideSlice(retryParsed, expectedCount, startNum);
        }
      };

      const [partA, partB] = await Promise.all([
        generateSlice(promptPartA, 7, 1),
        generateSlice(promptPartB, 6, 8),
      ]);

      return {
        status: 200,
        body: {
          ok: true,
          documentType,
          generatedAtIst: nowIst,
          engineLabel: 'Luna AI',
          modelUsed: model,
          content: { slides: [...partA, ...partB] },
        },
      };
    } catch (err: unknown) {
      const safe = sanitizeSecretStrings(
        err instanceof Error ? err.message : String(err)
      );
      if (isModelUnavailableError(safe)) {
        unavailableDocModels.add(model);
      }
      lastError = safe;
      console.warn(`[luna-doc][${requestId}] Model ${model} failed: ${safe}`);
    }
  }

  return {
    status: 502,
    body: {
      ok: false,
      error: `Luna AI could not generate validated ${documentType} content right now. Please try again. (${lastError.slice(0, 140)})`,
      code: 'AI_GENERATION_FAILED',
    },
  };
}
