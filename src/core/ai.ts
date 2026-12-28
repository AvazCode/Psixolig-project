import { getOwnConnection, useOwnConnection } from './aiConnection';
import {
  buildChatRequest,
  buildKeyRequest,
  buildModelsRequest,
  extractJson,
  getServiceName,
  readModels,
  readReply,
  type Connection,
  type HttpRequest,
  type Prompt,
} from './aiProviders';
import { ANSWER_OPTIONS, type Question, type Test } from './content';

// Users connect an AI of their own in the app (see aiConnection.ts). The two values below are
// optional and make the AI work for everyone at the expense of one Groq key.
// DEMO ONLY: an EXPO_PUBLIC_ key is readable by anyone who has the built app.
const SHARED_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;
// Set when the site is shared through scripts/share.mjs, which keeps the key on the server.
const PROXY_URL = process.env.EXPO_PUBLIC_AI_PROXY_URL;
const SHARED_CONNECTION: Connection = {
  providerId: 'groq',
  key: SHARED_KEY ?? '',
  model: 'openai/gpt-oss-120b',
  baseUrl: '',
};
const TIMEOUT_MS = 60_000; // models that think before answering can take half a minute
const MAX_TIPS = 3;

// These would clash with the frequency-based answer options.
const FREQUENCY_WORDS = /ba'zan|tez-tez|doim|ko'p hollarda|har kuni/i;

const QUESTIONS_PROMPT = `Sen ruhiy salomatlik skrining ilovasi uchun savollar tuzasan.
Qoidalar:
- Faqat o'zbek tilida, lotin alifbosida, imlo xatosiz, sodda va hurmatli ohangda, "siz" deb yoz.
- Har bir savol bitta aniq belgi haqida, qisqa (12 so'zgacha) va hozirgi zamonda bo'lsin. Javob variantlari: "Yo'q / Ba'zan / Ko'p hollarda / Deyarli har kuni".
- Grammatikasi sodda bo'lsin. Faqat shu qoliplardan foydalan: "... sezasizmi?", "... his qilasizmi?", "... qiyinmi?", "... bormi?", "... bo'ladimi?". Gapni "Siz" bilan boshlama.
- Savol ichida vaqt yoki takrorlanish so'zlarini yozma: "so'nggi 2 haftada", "ba'zan", "tez-tez", "doim", "ko'p hollarda", "har kuni".
- Har doim tez-tez uchrashi yomonroq holatni bildirsin. Ijobiy savol berma (masalan, "yaxshi uxlaysizmi?" mumkin emas).
- O'z joniga qasd, o'ziga zarar yetkazish, zo'ravonlik, dori va kasallik nomlari haqida so'rama.
- Savollar bir-birini ham, berilgan namunalarni ham takrorlamasin: mavzuning boshqa tomonlarini so'ra.
- "topic" har bir savolda har xil bo'lsin va aynan o'sha belgini atasin (masalan: "uyqu muammosi", "tez charchash"), mavzu nomini emas.
Faqat JSON qaytar: {"questions":[{"text":"savol matni?","topic":"belgining 2-4 so'zli qisqa nomi, kichik harfda"}]}`;

const ADVICE_PROMPT = `Sen ruhiy salomatlik skrining ilovasidagi yordamchisan. Berilgan tavsiyani tushuntirasan va kundalik hayot uchun oddiy maslahat berasan.
Qoidalar:
- Faqat o'zbek tilida, lotin alifbosida, imlo xatosiz, sodda va iliq ohangda, "siz" deb yoz.
- Tashxis qo'yma, kasallik nomini aytma, dori, qo'shimcha yoki o'simlik tavsiya qilma.
- "Siz sog'lomsiz" yoki "holatingiz barqaror" deb kafolat berma.
- Berilgan tavsiyani o'zgartirma. Maslahatlar mutaxassis o'rnini bosadi dema.
- Maslahatlar xavfsiz va aniq bo'lsin: uyqu tartibi, yengil harakat, dam olish, yaqinlar bilan suhbat kabi.
- Markdown ishlatma.
Faqat JSON qaytar: {"explanation":"2-3 gap: nega shunday tavsiya berildi","tips":["maslahat 1","maslahat 2","maslahat 3"]}`;

export type Advice = { explanation: string; tips: string[] };

// Carries a message that is safe to show to the user.
export class AiError extends Error {}

export function getAiErrorMessage(error: unknown): string {
  return error instanceof AiError ? error.message : 'AI javobida xato chiqdi.';
}

function describeStatus(status: number, name: string): string {
  switch (status) {
    case 400:
    case 422:
      return `${name} so'rovni qabul qilmadi. Kalitni tekshiring yoki boshqa model tanlang.`;
    case 401:
      return `${name} kaliti noto'g'ri yoki o'chirilgan.`;
    case 402:
      return `${name} hisobida mablag' yetarli emas.`;
    case 403:
      return `${name} ruxsat bermadi. Kalit huquqlarini tekshiring, VPN yoqilgan bo'lsa, o'chirib ko'ring.`;
    case 404:
      return `${name} bu modelni yoki manzilni topmadi. Boshqa model tanlang.`;
    case 429:
      return `${name} limiti yoki hisobdagi mablag' tugadi. Birozdan keyin urining.`;
    default:
      return `${name} xizmatida nosozlik bor. Birozdan keyin urining.`;
  }
}

export const hasSharedAi = Boolean(PROXY_URL || SHARED_KEY);

// The name of the service that gets the answers, or null when no AI is connected.
export function useAiName(): string | null {
  const own = useOwnConnection();
  if (own) return getServiceName(own);
  return hasSharedAi ? getServiceName(SHARED_CONNECTION) : null;
}

// Models mix several apostrophe and hyphen characters; keep the text consistent.
function cleanText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[ʻʼ‘’`]/g, "'")
    .replace(/\u2011/g, '-')
    .trim();
}

class HttpError extends AiError {
  status: number;

  constructor(status: number, name: string) {
    super(describeStatus(status, name));
    this.status = status;
  }
}

async function send({ url, headers, body }: HttpRequest, name: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: body ? 'POST' : 'GET',
      headers,
      body: body && JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) throw new HttpError(response.status, name);
    return await response.json();
  } catch (reason) {
    if (reason instanceof AiError) throw reason;
    if (controller.signal.aborted) throw new AiError(`${name} juda sekin javob berdi.`);
    if (reason instanceof SyntaxError) throw new AiError(`${name} tushunarsiz javob berdi.`);
    throw new AiError(`${name} bilan bog'lanib bo'lmadi. Internet va manzilni tekshiring.`);
  } finally {
    clearTimeout(timer);
  }
}

// Throws an AiError unless the service accepts the key. Listing the models spends no tokens.
export async function fetchModels(connection: Connection): Promise<string[]> {
  const name = getServiceName(connection);
  const keyRequest = buildKeyRequest(connection);
  try {
    if (keyRequest) await send(keyRequest, name);
    return readModels(await send(buildModelsRequest(connection), name));
  } catch (reason) {
    // Google and xAI answer a wrong key with 400; nothing else in these requests can be wrong.
    if (reason instanceof HttpError && reason.status === 400) throw new HttpError(401, name);
    throw reason;
  }
}

async function ask(connection: Connection, prompt: Prompt, url?: string) {
  const name = getServiceName(connection);
  const request = (isPlain: boolean) => {
    const built = buildChatRequest(connection, prompt, isPlain);
    return send(url ? { ...built, url } : built, name);
  };

  let data: unknown;
  try {
    data = await request(false);
  } catch (reason) {
    // The model may not know one of the optional settings, so it is asked once without them.
    const isRefused = reason instanceof HttpError && [400, 422].includes(reason.status);
    if (!isRefused) throw reason;
    data = await request(true);
  }

  const reply = readReply(data);
  if (reply === '') throw new AiError(`${name} javob bermadi. Boshqa model tanlab ko'ring.`);
  const result = extractJson(reply);
  if (!result) throw new AiError(`${name} tushunarsiz javob berdi. Qayta urining.`);
  return result;
}

// The user's own AI always comes first, so the shared key is not spent on them.
function askForJson(prompt: Prompt) {
  const own = getOwnConnection();
  if (own) return ask(own, prompt);
  return ask(SHARED_CONNECTION, prompt, PROXY_URL || undefined);
}

// A key can be valid while the account has no money or the model does not suit the app, so this
// asks a real, very short question.
export async function testConnection(connection: Connection): Promise<void> {
  await ask(connection, {
    system: 'Faqat JSON qaytar: {"ok":true}',
    user: 'Ulanishni tekshirish.',
    temperature: 0,
    effort: 'low',
    maxTokens: 500,
  });
}

// Retries once if the questions break a rule. Network and rate limit errors are not retried,
// because free plans allow few requests per day.
export async function generateQuestions(
  test: Test,
  count = test.questions.length,
): Promise<Question[]> {
  const questions = (await requestQuestions(test, count)) ?? (await requestQuestions(test, count));
  if (!questions) throw new AiError('AI yaroqli savol tuza olmadi.');
  return questions;
}

// Returns null unless there are exactly `count` usable questions.
async function requestQuestions(test: Test, count: number): Promise<Question[] | null> {
  const audience = test.isAboutChild
    ? 'Ota-ona farzandi haqida javob beradi. Savollarda "farzandingiz" deb yoz.'
    : "Kattalar o'zi haqida javob beradi.";
  const result = await askForJson({
    system: QUESTIONS_PROMPT,
    user: [
      `Mavzu: ${test.title} (${test.description}).`,
      audience,
      `Aynan ${count} ta savol tuz.`,
      `Namunalar (takrorlama): ${test.questions.map((question) => question.text).join(' ')}`,
    ].join('\n'),
    temperature: 0.4,
    effort: 'medium',
    maxTokens: 2500,
  });

  const questions: Question[] = Array.isArray(result.questions)
    ? result.questions.map((item: Partial<Question> | null) => ({
        text: cleanText(item?.text),
        topic: cleanText(item?.topic),
      }))
    : [];
  const isUsable =
    questions.length === count &&
    new Set(questions.map((item) => item.topic)).size === count &&
    new Set(questions.map((item) => item.text)).size === count &&
    questions.every((item) => item.text && item.topic && !FREQUENCY_WORDS.test(item.text));
  return isUsable ? questions : null;
}

// Sends the questions, answers and recommendation only: no name or age.
export async function requestAdvice(
  test: Test,
  answers: number[],
  recommendation: string,
): Promise<Advice> {
  const lines = test.questions.map(
    (question, index) => `${question.text} - ${ANSWER_OPTIONS[answers[index]].label}`,
  );
  const audience = test.isAboutChild
    ? 'Javob bergan odam ota-ona, savollar farzandi haqida. Maslahatni ota-onaga yoz.'
    : "Javob bergan odam o'zi haqida yozgan.";
  const result = await askForJson({
    system: ADVICE_PROMPT,
    user: [`Test: ${test.title}`, audience, ...lines, `Tavsiya: ${recommendation}`].join('\n'),
    temperature: 0.3,
    effort: 'low',
    maxTokens: 1000,
  });

  const explanation = cleanText(result.explanation);
  const tips: string[] = Array.isArray(result.tips)
    ? result.tips.map(cleanText).filter(Boolean).slice(0, MAX_TIPS)
    : [];
  if (!explanation || tips.length === 0) throw new AiError("AI to'liq javob bermadi.");
  return { explanation, tips };
}
