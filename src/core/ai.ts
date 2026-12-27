import { ANSWER_OPTIONS, type Question, type Test } from './content';

// DEMO ONLY: an EXPO_PUBLIC_ key is readable by anyone who has the built app.
// A real product must call the AI from its own server.
const API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;
// Set when the site is shared through scripts/share.mjs, which keeps the key on the server.
const PROXY_URL = process.env.EXPO_PUBLIC_AI_PROXY_URL;
const API_URL = PROXY_URL || 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'openai/gpt-oss-120b';
const TIMEOUT_MS = 20000;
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

function describeStatus(status: number): string {
  if (status === 429) return 'AI limiti vaqtincha tugadi. Birozdan keyin urining.';
  if (status === 401 || status === 403) return 'AI kaliti ishlamayapti.';
  return 'AI xizmatida nosozlik bor.';
}

export const isAiConfigured = Boolean(PROXY_URL || API_KEY);

// Models mix several apostrophe and hyphen characters; keep the text consistent.
function cleanText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[ʻʼ‘’`]/g, "'")
    .replace(/\u2011/g, '-')
    .trim();
}

type JsonRequest = {
  system: string;
  user: string;
  temperature: number;
  effort: 'low' | 'medium';
  maxTokens: number;
};

async function askForJson({ system, user, temperature, effort, maxTokens }: JsonRequest) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    let response: Response;
    try {
      response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(PROXY_URL ? {} : { Authorization: `Bearer ${API_KEY}` }),
        },
        body: JSON.stringify({
          model: MODEL,
          temperature,
          reasoning_effort: effort,
          max_completion_tokens: maxTokens,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
        }),
        signal: controller.signal,
      });
    } catch {
      throw new AiError(
        controller.signal.aborted
          ? 'AI juda sekin javob berdi.'
          : "AI'ga ulanib bo'lmadi. Internetni tekshiring.",
      );
    }
    if (!response.ok) throw new AiError(describeStatus(response.status));

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  } finally {
    clearTimeout(timer);
  }
}

// Retries once if the questions break a rule. Network and rate limit errors are not retried,
// because the free Groq plan allows few requests per day.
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
