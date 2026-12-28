// Builds the site, serves it from dist/ and passes AI requests on to Groq, so the key never
// reaches the browser. For sharing the demo through a temporary tunnel only.
import { execSync } from 'node:child_process';
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const PORT = 3000;
const ROOT = resolve(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist');
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'openai/gpt-oss-120b';
const PROMPT_START = 'Sen ruhiy salomatlik skrining ilovasi';
const MAX_BODY_BYTES = 20_000;
const MAX_TOKENS = 2500;
const MAX_AI_REQUESTS = 60; // per start, below the daily limit of the free Groq plan

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
};

function readKey() {
  const envFile = join(ROOT, '.env.local');
  if (!existsSync(envFile)) return '';
  return (
    readFileSync(envFile, 'utf8')
      .match(/^\s*EXPO_PUBLIC_GROQ_API_KEY\s*=\s*["']?([^"'\r\n]*)/m)?.[1]
      .trim() ?? ''
  );
}

const key = readKey();
let aiRequests = 0;

function sendJson(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(body));
}

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

// Accepts only the two kinds of request the app makes, not arbitrary use of the key.
async function handleAi(request, response) {
  if (key === '') return sendJson(response, 404, {});
  const body = await readBody(request);
  const [system, user] = Array.isArray(body?.messages) ? body.messages : [];
  if (!system?.content?.startsWith?.(PROMPT_START) || typeof user?.content !== 'string') {
    return sendJson(response, 400, {});
  }
  if (aiRequests >= MAX_AI_REQUESTS) return sendJson(response, 429, {});
  aiRequests += 1;

  const answer = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      temperature: Number(body.temperature) || 0.3,
      reasoning_effort: body.reasoning_effort === 'medium' ? 'medium' : 'low',
      max_completion_tokens: Math.min(Number(body.max_completion_tokens) || 1000, MAX_TOKENS),
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system.content },
        { role: 'user', content: user.content },
      ],
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!answer.ok) return sendJson(response, answer.status, {});
  const data = await answer.json();
  return sendJson(response, 200, { choices: data.choices });
}

function serveFile(request, response) {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  let file = resolve(join(DIST, path));
  const isInside = file.startsWith(DIST + sep);
  if (!isInside || !existsSync(file) || !statSync(file).isFile()) file = join(DIST, 'index.html');
  response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
}

// The key is blanked for the build, because EXPO_PUBLIC_ values end up in the site code.
execSync('npx expo export --platform web --clear', {
  cwd: ROOT,
  stdio: 'inherit',
  env: {
    ...process.env,
    EXPO_PUBLIC_GROQ_API_KEY: '',
    EXPO_PUBLIC_AI_PROXY_URL: key ? '/api/ai' : '',
  },
});

const hasLeak =
  key !== '' &&
  readdirSync(DIST, { recursive: true })
    .map((name) => join(DIST, name))
    .some((file) => statSync(file).isFile() && readFileSync(file).includes(key));
if (hasLeak) {
  console.error("To'xtatildi: AI kaliti sayt kodiga tushib qolgan.");
  process.exit(1);
}

createServer(async (request, response) => {
  try {
    if (request.method === 'POST' && request.url === '/api/ai') await handleAi(request, response);
    else if (request.method === 'GET' || request.method === 'HEAD') serveFile(request, response);
    else sendJson(response, 405, {});
  } catch {
    if (!response.headersSent) sendJson(response, 502, {});
    else response.end();
  }
}).listen(PORT, '127.0.0.1', () => {
  console.log(`http://localhost:${PORT} (AI: ${key ? 'yoqilgan' : "kalit yo'q"})`);
});
