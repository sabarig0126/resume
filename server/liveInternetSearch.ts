export interface LiveSearchSourceItem {
  source: string;
  title: string;
  snippet: string;
  url?: string;
}

export interface LiveSearchResponse {
  query: string;
  searchedAtIso: string;
  results: LiveSearchSourceItem[];
}

export interface LiveWeatherResponse {
  location: string;
  resolvedName: string;
  searchedAtIso: string;
  temperatureCelsius?: number;
  apparentTemperatureCelsius?: number;
  humidityPercent?: number;
  windSpeedKmh?: number;
  condition?: string;
  error?: string;
}

export interface LiveCurrencyResponse {
  amount: number;
  from: string;
  to: string;
  rate?: number;
  convertedAmount?: number;
  updatedAt?: string;
  error?: string;
}

export interface MathCalculationResponse {
  expression: string;
  result?: number;
  error?: string;
}

const EXTERNAL_FETCH_TIMEOUT_MS = 3800;

const WMO_WEATHER_DESCRIPTIONS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
};

function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchJsonSafe<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'SabariPortfolioLuna/1.0 (+https://portfolio.local)',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(EXTERNAL_FETCH_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text.trim()) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function searchWikipediaAndSummaries(query: string): Promise<LiveSearchSourceItem[]> {
  const encoded = encodeURIComponent(query.trim());
  const searchData = await fetchJsonSafe<{
    query?: { search?: Array<{ title?: string; snippet?: string }> };
  }>(
    `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encoded}&srprop=snippet&format=json&srlimit=3`
  );

  const hits = searchData?.query?.search ?? [];
  if (hits.length === 0) return [];

  const summaryPromises = hits.slice(0, 2).map(async (hit) => {
    const title = hit.title?.trim();
    if (!title) return null;
    const summary = await fetchJsonSafe<{
      title?: string;
      extract?: string;
      content_urls?: { desktop?: { page?: string } };
    }>(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);

    const snippet = summary?.extract?.trim() || stripHtmlTags(hit.snippet || '');
    if (!snippet) return null;
    return {
      source: 'Wikipedia',
      title: summary?.title || title,
      snippet: snippet.slice(0, 240),
      url: summary?.content_urls?.desktop?.page,
    } satisfies LiveSearchSourceItem;
  });

  const resolved = await Promise.all(summaryPromises);
  const items: LiveSearchSourceItem[] = [];
  for (const r of resolved) {
    if (r) items.push(r);
  }

  if (hits[2]?.title && hits[2]?.snippet) {
    items.push({
      source: 'Wikipedia Search',
      title: hits[2].title,
      snippet: stripHtmlTags(hits[2].snippet).slice(0, 260),
    });
  }

  return items;
}

async function searchDuckDuckGoInstant(query: string): Promise<LiveSearchSourceItem[]> {
  const encoded = encodeURIComponent(query.trim());
  const data = await fetchJsonSafe<{
    Heading?: string;
    AbstractText?: string;
    AbstractURL?: string;
    AbstractSource?: string;
    Answer?: string;
    Definition?: string;
  }>(`https://api.duckduckgo.com/?q=${encoded}&format=json&no_html=1&skip_disambig=1`);

  if (!data) return [];

  const text = (data.AbstractText || data.Answer || data.Definition || '').trim();
  if (!text) return [];

  return [
    {
      source: data.AbstractSource || 'DuckDuckGo Instant Answer',
      title: data.Heading || query,
      snippet: text.slice(0, 240),
      url: data.AbstractURL || undefined,
    },
  ];
}

async function searchTechAndNews(query: string): Promise<LiveSearchSourceItem[]> {
  const encoded = encodeURIComponent(query.trim());
  const hnData = await fetchJsonSafe<{
    hits?: Array<{ title?: string; url?: string; story_text?: string; created_at?: string }>;
  }>(`https://hn.algolia.com/api/v1/search?query=${encoded}&tags=story&hitsPerPage=3`);

  const items: LiveSearchSourceItem[] = [];
  for (const hit of hnData?.hits ?? []) {
    if (!hit.title) continue;
    const datePart = hit.created_at ? hit.created_at.slice(0, 10) : '';
    const extra = hit.story_text ? ` — ${stripHtmlTags(hit.story_text).slice(0, 180)}` : '';
    items.push({
      source: 'Hacker News',
      title: hit.title,
      snippet: `${datePart ? `[${datePart}] ` : ''}${hit.title}${extra}`.slice(0, 300),
      url: hit.url,
    });
  }
  return items;
}

async function searchSoftwareRegistry(query: string): Promise<LiveSearchSourceItem[]> {
  const normalized = query.toLowerCase();
  const items: LiveSearchSourceItem[] = [];

  const npmMatch = normalized.match(/\b(?:npm|node\s*package|javascript|typescript|react|vite|express|tailwind|next)\b(?:\s+([a-z0-9._-]+))?/i);
  const pkgCandidate = normalized.match(/\b(react|vite|typescript|express|tailwindcss|openai|lucide-react|next|vue|svelte|angular)\b/i)?.[1];
  if (pkgCandidate || (npmMatch && npmMatch[1])) {
    const pkg = (pkgCandidate || npmMatch?.[1] || '').toLowerCase();
    const npm = await fetchJsonSafe<{ name?: string; version?: string; description?: string }>(
      `https://registry.npmjs.org/${encodeURIComponent(pkg)}/latest`
    );
    if (npm?.name && npm?.version) {
      items.push({
        source: 'npm Registry',
        title: `${npm.name} latest version`,
        snippet: `Latest version: ${npm.version}${npm.description ? ` — ${npm.description}` : ''}`.slice(0, 260),
        url: `https://www.npmjs.com/package/${npm.name}`,
      });
    }
  }

  const pyPkg = normalized.match(/\b(?:pypi|pip)\s+([a-z0-9._-]+)\b/i)?.[1]
    || normalized.match(/\b(numpy|pandas|scikit-learn|tensorflow|pytorch|torch|fastapi|django|flask)\b/i)?.[1];
  if (pyPkg) {
    const py = await fetchJsonSafe<{ info?: { name?: string; version?: string; summary?: string } }>(
      `https://pypi.org/pypi/${encodeURIComponent(pyPkg.toLowerCase())}/json`
    );
    if (py?.info?.name && py?.info?.version) {
      items.push({
        source: 'PyPI Registry',
        title: `${py.info.name} latest version`,
        snippet: `Latest version: ${py.info.version}${py.info.summary ? ` — ${py.info.summary}` : ''}`.slice(0, 260),
        url: `https://pypi.org/project/${py.info.name}/`,
      });
    }
  }

  return items;
}

const SABARI_QUERY_RE =
  /\b(?:sabari|sabarivasan(?:\s+g)?|sabari\s+g|sabarig0126|pearl[\s-]*ai)\b|சபரி/i;

const SABARI_IDENTITY_MATCH_RE =
  /sabarig0126|sabarivasan-g-774ba6375|pearl[\s-]*ai|sri\s*ramakrishna\s+institute|coimbatore|gsabarivasan007/i;

async function searchSabariVerifiedGitHub(): Promise<LiveSearchSourceItem[]> {
  const [profile, repos] = await Promise.all([
    fetchJsonSafe<{
      login?: string;
      name?: string;
      bio?: string | null;
      public_repos?: number;
      html_url?: string;
      blog?: string | null;
      location?: string | null;
    }>('https://api.github.com/users/sabarig0126'),
    fetchJsonSafe<
      Array<{
        name?: string;
        description?: string | null;
        language?: string | null;
        html_url?: string;
        homepage?: string | null;
        updated_at?: string;
      }>
    >('https://api.github.com/users/sabarig0126/repos?sort=updated&per_page=5'),
  ]);

  const items: LiveSearchSourceItem[] = [];
  if (profile?.html_url && profile.login) {
    items.push({
      source: 'GitHub (Verified Profile for Sabari)',
      title: `GitHub @${profile.login} (${typeof profile.public_repos === 'number' ? `${profile.public_repos} public repositories` : 'public profile'})`,
      snippet: [
        profile.bio ? `Bio: ${profile.bio}` : null,
        profile.location ? `Location: ${profile.location}` : null,
        profile.blog ? `Website: ${profile.blog}` : null,
        'Verified match for Sabari via portfolio GitHub handle sabarig0126.',
      ]
        .filter(Boolean)
        .join(' | '),
      url: profile.html_url,
    });
  }

  if (Array.isArray(repos)) {
    for (const repo of repos) {
      if (!repo.name || !repo.html_url) continue;
      const updated = repo.updated_at ? repo.updated_at.slice(0, 10) : '';
      const details = [
        repo.description || null,
        repo.language ? `Language: ${repo.language}` : null,
        updated ? `Updated: ${updated}` : null,
        repo.homepage ? `Live site: ${repo.homepage}` : null,
      ]
        .filter(Boolean)
        .join(' | ');
      items.push({
        source: 'GitHub Repository (Verified Sabari Repo)',
        title: repo.name,
        snippet: details || `Public repository ${repo.name} under @sabarig0126.`,
        url: repo.html_url,
      });
    }
  }

  return items;
}

async function searchGitHubRepositories(query: string): Promise<LiveSearchSourceItem[]> {
  if (!/\b(?:github|repo|repository|repositories|open\s*source|library)\b/i.test(query)) {
    return [];
  }
  const encoded = encodeURIComponent(query.trim().slice(0, 120));
  const data = await fetchJsonSafe<{
    items?: Array<{
      full_name?: string;
      description?: string | null;
      language?: string | null;
      stargazers_count?: number;
      html_url?: string;
    }>;
  }>(`https://api.github.com/search/repositories?q=${encoded}&sort=stars&order=desc&per_page=3`);

  const items: LiveSearchSourceItem[] = [];
  for (const repo of data?.items ?? []) {
    if (!repo.full_name || !repo.html_url) continue;
    items.push({
      source: 'GitHub Search',
      title: repo.full_name,
      snippet: `${repo.description ? `${repo.description} ` : ''}(${repo.language || 'Code'}, ${repo.stargazers_count ?? 0} stars)`.slice(0, 260),
      url: repo.html_url,
    });
  }
  return items;
}

export async function searchLiveInternet(rawQuery: string): Promise<LiveSearchResponse> {
  const query = rawQuery.trim().slice(0, 240);
  const searchedAtIso = new Date().toISOString();

  if (!query) {
    return { query: '', searchedAtIso, results: [] };
  }

  const isSabariQuery = SABARI_QUERY_RE.test(query);
  if (
    isSabariQuery &&
    /\b(?:age|years?\s+old|old|born|birth|dob|yob|bday|birthday|vayasu|pirantha)\b|வயசு|வயது|பிறந்த/i.test(query)
  ) {
    return { query, searchedAtIso, results: [] };
  }

  const shouldCheckTech =
    /\b(latest|version|release|news|update|framework|library|sdk|model|ai|tech|programming|python|react|node|typescript|npm|pypi|api|today|202\d)\b/i.test(
      query
    );

  const [sabariGitHubResults, ghSearchResults, wikiResults, ddgResults, techResults, pkgResults] =
    await Promise.all([
      isSabariQuery ? searchSabariVerifiedGitHub() : Promise.resolve([]),
      !isSabariQuery ? searchGitHubRepositories(query) : Promise.resolve([]),
      searchWikipediaAndSummaries(query),
      searchDuckDuckGoInstant(query),
      shouldCheckTech && !isSabariQuery ? searchTechAndNews(query) : Promise.resolve([]),
      shouldCheckTech && !isSabariQuery ? searchSoftwareRegistry(query) : Promise.resolve([]),
    ]);

  // For Sabari queries, exclude unrelated Wikipedia/DDG/news namesakes that do not verify against Sabari's identity
  const filteredExternal = isSabariQuery
    ? [...wikiResults, ...ddgResults].filter((item) =>
        SABARI_IDENTITY_MATCH_RE.test(`${item.title} ${item.snippet} ${item.url || ''}`)
      )
    : [...pkgResults, ...ghSearchResults, ...ddgResults, ...wikiResults, ...techResults];

  const sabariProfileAnchors: LiveSearchSourceItem[] = isSabariQuery
    ? [
        {
          source: 'Verified Sabari Public Profiles',
          title: 'Verified LinkedIn & Live Project URLs',
          snippet:
            'Matched profiles for Sabari: GitHub (https://github.com/sabarig0126), LinkedIn (https://www.linkedin.com/in/sabarivasan-g-774ba6375), Pearl AI (https://pearl-ai-op97.onrender.com/). Always refer to him solely as "Sabari" in your response and cite the source URLs used.',
          url: 'https://www.linkedin.com/in/sabarivasan-g-774ba6375',
        },
      ]
    : [];

  const combined = [...sabariGitHubResults, ...sabariProfileAnchors, ...filteredExternal];
  const deduped: LiveSearchSourceItem[] = [];
  const seenKeys = new Set<string>();

  for (const item of combined) {
    const key = `${item.source}:${item.title.toLowerCase()}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    deduped.push(item);
    if (deduped.length >= 4) break;
  }

  return {
    query,
    searchedAtIso,
    results: deduped,
  };
}

export async function fetchLiveWeather(rawLocation: string): Promise<LiveWeatherResponse> {
  const location = rawLocation.trim().slice(0, 120);
  const searchedAtIso = new Date().toISOString();

  if (!location) {
    return { location: '', resolvedName: '', searchedAtIso, error: 'Location is required.' };
  }

  const geo = await fetchJsonSafe<{
    results?: Array<{
      name?: string;
      admin1?: string;
      country?: string;
      latitude?: number;
      longitude?: number;
    }>;
  }>(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`);

  const place = geo?.results?.[0];
  if (!place || typeof place.latitude !== 'number' || typeof place.longitude !== 'number') {
    return {
      location,
      resolvedName: location,
      searchedAtIso,
      error: `Could not find weather coordinates for "${location}".`,
    };
  }

  const forecast = await fetchJsonSafe<{
    current?: {
      temperature_2m?: number;
      apparent_temperature?: number;
      relative_humidity_2m?: number;
      wind_speed_10m?: number;
      weather_code?: number;
    };
  }>(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`
  );

  const cur = forecast?.current;
  const resolvedName = [place.name, place.admin1, place.country].filter(Boolean).join(', ');
  if (!cur) {
    return {
      location,
      resolvedName,
      searchedAtIso,
      error: 'Live weather forecast is temporarily unavailable.',
    };
  }

  return {
    location,
    resolvedName,
    searchedAtIso,
    temperatureCelsius: cur.temperature_2m,
    apparentTemperatureCelsius: cur.apparent_temperature,
    humidityPercent: cur.relative_humidity_2m,
    windSpeedKmh: cur.wind_speed_10m,
    condition:
      typeof cur.weather_code === 'number'
        ? WMO_WEATHER_DESCRIPTIONS[cur.weather_code] ?? `Weather code ${cur.weather_code}`
        : undefined,
  };
}

export async function fetchCurrencyConversion(
  amount: number,
  fromCurrency: string,
  toCurrency: string
): Promise<LiveCurrencyResponse> {
  const from = fromCurrency.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  const to = toCurrency.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  const safeAmount = Number.isFinite(amount) ? amount : 1;

  if (from.length !== 3 || to.length !== 3) {
    return {
      amount: safeAmount,
      from,
      to,
      error: 'Provide valid 3-letter ISO currency codes (e.g., USD, INR, EUR).',
    };
  }

  const data = await fetchJsonSafe<{
    result?: string;
    time_last_update_utc?: string;
    rates?: Record<string, number>;
  }>(`https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`);

  const rate = data?.rates?.[to];
  if (!data || data.result !== 'success' || typeof rate !== 'number') {
    return {
      amount: safeAmount,
      from,
      to,
      error: `Unable to fetch live exchange rate for ${from} to ${to}.`,
    };
  }

  return {
    amount: safeAmount,
    from,
    to,
    rate,
    convertedAmount: Number((safeAmount * rate).toFixed(4)),
    updatedAt: data.time_last_update_utc,
  };
}

/**
 * Safe recursive-descent arithmetic evaluator (no eval/Function).
 * Supports +, -, *, /, %, ^, parentheses, and decimals.
 */
export function evaluateMathExpression(rawExpression: string): MathCalculationResponse {
  const expression = rawExpression.trim().slice(0, 160);
  if (!expression) {
    return { expression: '', error: 'Expression is empty.' };
  }
  if (!/^[0-9+\-*/%^().\s]+$/.test(expression)) {
    return { expression, error: 'Only numeric arithmetic operators (+, -, *, /, %, ^, parentheses) are allowed.' };
  }

  let index = 0;
  const skipSpaces = () => {
    while (index < expression.length && /\s/.test(expression[index])) index += 1;
  };

  const parseExpression = (): number => parseAddSub();

  const parseAddSub = (): number => {
    let left = parseMulDiv();
    while (true) {
      skipSpaces();
      const ch = expression[index];
      if (ch === '+' || ch === '-') {
        index += 1;
        const right = parseMulDiv();
        left = ch === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  const parseMulDiv = (): number => {
    let left = parsePower();
    while (true) {
      skipSpaces();
      const ch = expression[index];
      if (ch === '*' || ch === '/' || ch === '%') {
        index += 1;
        const right = parsePower();
        if ((ch === '/' || ch === '%') && right === 0) {
          throw new Error('Division by zero');
        }
        left = ch === '*' ? left * right : ch === '/' ? left / right : left % right;
      } else {
        break;
      }
    }
    return left;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    skipSpaces();
    if (expression[index] === '^') {
      index += 1;
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  };

  const parseUnary = (): number => {
    skipSpaces();
    const ch = expression[index];
    if (ch === '+') {
      index += 1;
      return parseUnary();
    }
    if (ch === '-') {
      index += 1;
      return -parseUnary();
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    skipSpaces();
    if (expression[index] === '(') {
      index += 1;
      const val = parseExpression();
      skipSpaces();
      if (expression[index] !== ')') {
        throw new Error('Missing closing parenthesis');
      }
      index += 1;
      return val;
    }

    const start = index;
    let sawDot = false;
    while (index < expression.length) {
      const ch = expression[index];
      if (ch >= '0' && ch <= '9') {
        index += 1;
      } else if (ch === '.' && !sawDot) {
        sawDot = true;
        index += 1;
      } else {
        break;
      }
    }
    if (start === index) {
      throw new Error('Unexpected token in expression');
    }
    const num = Number(expression.slice(start, index));
    if (!Number.isFinite(num)) {
      throw new Error('Invalid number');
    }
    return num;
  };

  try {
    const value = parseExpression();
    skipSpaces();
    if (index < expression.length || !Number.isFinite(value)) {
      return { expression, error: 'Malformed arithmetic expression.' };
    }
    const rounded = Number.isInteger(value) ? value : Number(value.toFixed(6));
    return { expression, result: rounded };
  } catch (err: unknown) {
    return {
      expression,
      error: err instanceof Error ? err.message : 'Unable to evaluate expression.',
    };
  }
}
