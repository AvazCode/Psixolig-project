// The AI services a user can connect, and how to talk to each of them. Everything here is a plain
// calculation without imports, so it is covered by tests/aiProviders.test.mjs.

export type ProviderId =
  | 'groq'
  | 'gemini'
  | 'openai'
  | 'anthropic'
  | 'openrouter'
  | 'deepseek'
  | 'mistral'
  | 'xai'
  | 'custom';

export type Provider = {
  id: ProviderId;
  name: string;
  baseUrl: string; // empty for a custom service, whose address the user types
  keysUrl: string; // where the user gets a key
  keyHint: string;
  note: string; // what to know before choosing it
  // Tried in this order against the list of models the service returns. Names of models change
  // often, so an exact name is followed by a pattern, of which the newest match is taken.
  preferredModels: (string | RegExp)[];
  isAnthropic?: boolean; // speaks Anthropic's own format instead of OpenAI's
  acceptsEffort?: boolean; // knows `reasoning_effort`
  keyCheckPath?: string; // for a service that lists its models even without a valid key
};

export const PROVIDERS: Provider[] = [
  {
    id: 'groq',
    name: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    keysUrl: 'https://console.groq.com/keys',
    keyHint: 'gsk_...',
    note: 'Tez ishlaydi, bepul limiti bor. Boshlash uchun qulay.',
    preferredModels: ['openai/gpt-oss-120b', /gpt-oss/, /llama/],
    acceptsEffort: true,
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    keysUrl: 'https://aistudio.google.com/apikey',
    keyHint: 'AIza... yoki AQ....',
    note: "Bepul limiti bor. Bepul tarifda Google yuborilgan matnlardan o'z mahsulotlarini yaxshilash uchun foydalanadi, pullik tarifda foydalanmaydi.",
    preferredModels: ['gemini-helium', /^gemini-[\d.]+-flash$/, /^gemini-/],
    acceptsEffort: true,
  },
  {
    id: 'openai',
    name: 'OpenAI (ChatGPT)',
    baseUrl: 'https://api.openai.com/v1',
    keysUrl: 'https://platform.openai.com/api-keys',
    keyHint: 'sk-proj-...',
    note: "Hisobda mablag' bo'lishi kerak. ChatGPT obunasi API uchun o'tmaydi.",
    preferredModels: ['gpt-6.2-sol', /^gpt-[\d.]+-sol$/, /^gpt-[\d.]+$/, /^gpt-/],
    acceptsEffort: true,
  },
  {
    id: 'anthropic',
    name: 'Claude',
    baseUrl: 'https://api.anthropic.com/v1',
    keysUrl: 'https://platform.claude.com/settings/keys',
    keyHint: 'sk-ant-...',
    note: "Hisobda mablag' bo'lishi kerak.",
    preferredModels: ['claude-opus-5-6', /^claude-opus-/, /^claude-/],
    isAnthropic: true,
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    keysUrl: 'https://openrouter.ai/keys',
    keyHint: 'sk-or-v1-...',
    note: "Bitta kalit bilan yuzlab model. So'rov tanlangan modelni ishlatadigan kompaniyaga uzatiladi.",
    preferredModels: ['openai/gpt-oss-120b', /gpt-oss/],
    keyCheckPath: '/key',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com',
    keysUrl: 'https://platform.deepseek.com/api_keys',
    keyHint: 'sk-...',
    note: "Hisobda mablag' bo'lishi kerak.",
    preferredModels: ['deepseek-flash', /flash/],
  },
  {
    id: 'mistral',
    name: 'Mistral',
    baseUrl: 'https://api.mistral.ai/v1',
    keysUrl: 'https://console.mistral.ai/api-keys',
    keyHint: 'Kalit',
    note: 'Kalit olish uchun Mistral hisobi kerak.',
    preferredModels: ['mistral-large-latest', /^mistral-large/, /^mistral-/],
  },
  {
    id: 'xai',
    name: 'Grok (xAI)',
    baseUrl: 'https://api.x.ai/v1',
    keysUrl: 'https://console.x.ai',
    keyHint: 'xai-...',
    note: "Hisobda mablag' bo'lishi kerak.",
    preferredModels: ['grok-4.7', /^grok-[\d.]+$/, /^grok-/],
  },
  {
    id: 'custom',
    name: 'Boshqa AI',
    baseUrl: '',
    keysUrl: '',
    keyHint: 'Kalit',
    note: "OpenAI formatida ishlaydigan istalgan xizmat, masalan Together yoki o'z kompyuteringizdagi Ollama.",
    preferredModels: [],
  },
];

// What is needed to use a service. `baseUrl` is filled for a custom service only.
export type Connection = { providerId: ProviderId; key: string; model: string; baseUrl: string };

export function getProvider(id: ProviderId): Provider {
  return PROVIDERS.find((item) => item.id === id) ?? PROVIDERS[0];
}

function getBaseUrl({ providerId, baseUrl }: Connection): string {
  return getProvider(providerId).baseUrl || baseUrl;
}

// The name shown to the user, who must know where the answers are sent.
export function getServiceName(connection: Connection): string {
  if (connection.providerId !== 'custom') return getProvider(connection.providerId).name;
  return connection.baseUrl.replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
}

export function isConnection(value: unknown): value is Connection {
  if (typeof value !== 'object' || value === null) return false;
  const { providerId, key, model, baseUrl } = value as Record<string, unknown>;
  return (
    PROVIDERS.some((item) => item.id === providerId) &&
    typeof key === 'string' &&
    typeof model === 'string' &&
    model !== '' &&
    typeof baseUrl === 'string' &&
    (providerId !== 'custom' || validateBaseUrl(baseUrl) === null)
  );
}

// ---- Entering a key ----

// Copying often adds spaces or line breaks, which a key never contains.
export function cleanKey(value: string): string {
  return value.replace(/\s/g, '');
}

const KEY_PATTERNS: [ProviderId, RegExp][] = [
  ['groq', /^gsk_/],
  ['anthropic', /^sk-ant-/],
  ['openrouter', /^sk-or-/],
  ['openai', /^sk-(proj|svcacct)-/],
  ['deepseek', /^sk-[0-9a-f]{32}$/],
  ['xai', /^xai-/],
  ['gemini', /^(AIza|AQ\.)/],
];

// Returns null for a key without a recognisable beginning; the user then picks the service.
export function detectProvider(value: string): ProviderId | null {
  const key = cleanKey(value);
  return KEY_PATTERNS.find(([, pattern]) => pattern.test(key))?.[0] ?? null;
}

const KEY_LENGTH_MIN = 16;

// Only the shape is checked here; whether the key works is asked from the service itself.
export function validateKey(value: string, providerId: ProviderId): string | null {
  const key = cleanKey(value);
  // A service on the user's own computer often needs no key.
  if (key === '') return providerId === 'custom' ? null : "Kalitni maydonga qo'ying.";
  // Other characters cannot be sent in a request header at all.
  if (!/^[\x21-\x7e]+$/.test(key)) return 'Kalitda ortiqcha belgi bor. Uni qayta nusxalang.';
  if (providerId !== 'custom' && key.length < KEY_LENGTH_MIN) {
    return "Kalit to'liq emas. Uni qayta nusxalang.";
  }
  return null;
}

// Accepts the full address of the chat method too, because documentation often shows that one.
export function cleanBaseUrl(value: string): string {
  return value
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/chat\/completions$/i, '');
}

const SECURE_URL = /^https:\/\/[^\s/?#@]+(\/[^\s?#]*)?$/i;
const LOCAL_URL =
  /^http:\/\/(localhost|127\.0\.0\.1|10(\.\d{1,3}){3}|192\.168(\.\d{1,3}){2}|172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2})(:\d+)?(\/[^\s?#]*)?$/i;

export function validateBaseUrl(value: string): string | null {
  const url = cleanBaseUrl(value);
  if (url === '') return 'AI manzilini yozing.';
  if (SECURE_URL.test(url) || LOCAL_URL.test(url)) return null;
  // Over plain http anyone on the way could read the key and the answers.
  return "Manzil https:// bilan boshlansin. http:// faqat o'z kompyuteringiz uchun ishlaydi.";
}

// ---- Models ----

const NOT_CHAT =
  /embed|whisper|tts|audio|realtime|transcri|speech|voice|image|imagine|imagen|video|veo|sora|lyria|dall-e|moderation|guard|rerank|ocr|orpheus|live|robotics|computer-use|:batch$/i;

// Reads the list a service returns and leaves out models that cannot hold a conversation.
export function readModels(data: unknown): string[] {
  const items = (data as { data?: unknown } | null)?.data;
  if (!Array.isArray(items)) return [];
  const ids = items
    .map((item: { id?: unknown } | null) => item?.id)
    .filter((id): id is string => typeof id === 'string' && id !== '')
    .map((id) => id.replace(/^models\//, '')); // Google adds this prefix
  return [...new Set(ids)].filter((id) => !NOT_CHAT.test(id));
}

export function pickModel(provider: Provider, models: string[]): string | null {
  for (const wanted of provider.preferredModels) {
    if (typeof wanted === 'string') {
      if (models.includes(wanted)) return wanted;
      continue;
    }
    const newest = models
      .filter((id) => wanted.test(id))
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
      .at(-1);
    if (newest) return newest;
  }
  return models.at(0) ?? null;
}

// ---- Requests ----

export type Prompt = {
  system: string;
  user: string;
  temperature: number;
  effort: 'low' | 'medium';
  maxTokens: number;
};

export type HttpRequest = { url: string; headers: Record<string, string>; body?: object };

const ANTHROPIC_VERSION = '2026-10-21';
// Includes the model's own thinking, so a small limit would cut the answer off.
const ANTHROPIC_MAX_TOKENS = 16000;

function getHeaders({ providerId, key }: Connection): Record<string, string> {
  if (getProvider(providerId).isAnthropic) {
    return {
      'x-api-key': key,
      'anthropic-version': ANTHROPIC_VERSION,
      // Without it Anthropic refuses requests from a browser. Here the key is the user's own.
      'anthropic-dangerous-direct-browser-access': 'true',
    };
  }
  return key === '' ? {} : { Authorization: `Bearer ${key}` };
}

export function buildModelsRequest(connection: Connection): HttpRequest {
  const query = getProvider(connection.providerId).isAnthropic ? '?limit=100' : '';
  return {
    url: `${getBaseUrl(connection)}/models${query}`,
    headers: getHeaders(connection),
  };
}

// Null when listing the models already proves that the key works.
export function buildKeyRequest(connection: Connection): HttpRequest | null {
  const { keyCheckPath } = getProvider(connection.providerId);
  if (!keyCheckPath) return null;
  return { url: getBaseUrl(connection) + keyCheckPath, headers: getHeaders(connection) };
}

// `isPlain` leaves out every optional setting, because some models refuse a few of them.
export function buildChatRequest(
  connection: Connection,
  prompt: Prompt,
  isPlain = false,
): HttpRequest {
  const provider = getProvider(connection.providerId);
  const { model } = connection;
  const { system, user, temperature, effort, maxTokens } = prompt;
  const headers = { ...getHeaders(connection), 'Content-Type': 'application/json' };

  if (provider.isAnthropic) {
    return {
      url: `${getBaseUrl(connection)}/messages`,
      headers,
      body: {
        model,
        max_tokens: ANTHROPIC_MAX_TOKENS,
        system,
        messages: [{ role: 'user', content: user }],
        ...(!isPlain && { output_config: { effort } }),
      },
    };
  }

  return {
    url: `${getBaseUrl(connection)}/chat/completions`,
    headers,
    body: {
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      ...(!isPlain && { response_format: { type: 'json_object' } }),
      ...(!isPlain && provider.acceptsEffort && { reasoning_effort: effort }),
      // scripts/share.mjs reads these too.
      ...(!isPlain && provider.id === 'groq' && { temperature, max_completion_tokens: maxTokens }),
    },
  };
}

type TextPart = { type?: unknown; text?: unknown } | null;

// Some models send their thinking as separate parts; only the text is the answer.
function joinText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .filter((part: TextPart) => part?.type === 'text' && typeof part.text === 'string')
    .map((part: { text: string }) => part.text)
    .join('');
}

// Returns an empty text when the model refused or sent nothing.
export function readReply(data: unknown): string {
  const reply = data as {
    content?: unknown; // Anthropic
    stop_reason?: unknown;
    choices?: { message?: { content?: unknown } | null }[]; // everyone else
  } | null;
  if (reply?.stop_reason === 'refusal') return '';
  return joinText(reply?.choices?.[0]?.message?.content ?? reply?.content).trim();
}

// Models asked for JSON may still wrap it in Markdown or add a sentence. Null if there is none.
export function extractJson(text: string): Record<string, unknown> | null {
  const answer = text.replace(/<think>[\s\S]*?<\/think>/gi, '');
  const candidates = [answer, answer.slice(answer.indexOf('{'), answer.lastIndexOf('}') + 1)];
  for (const candidate of candidates) {
    try {
      const value: unknown = JSON.parse(candidate);
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        return value as Record<string, unknown>;
      }
    } catch {
      // Not JSON as it is; the next candidate may be.
    }
  }
  return null;
}
