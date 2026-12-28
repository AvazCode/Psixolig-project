// Stops API keys from reaching Git. Runs before every commit (.githooks/pre-commit) on the
// staged files, and with --all on every tracked file and the whole history.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const MIN_SECRET_LENGTH = 12;

const PATTERNS = [
  ['Groq', /gsk_[A-Za-z0-9]{20,}/],
  ['OpenAI yoki Anthropic', /sk-[A-Za-z0-9_-]{20,}/],
  ['Google', /AIza[A-Za-z0-9_-]{35}|\bAQ\.[A-Za-z0-9_-]{30,}/],
  ['xAI', /xai-[A-Za-z0-9]{20,}/],
  ['GitHub', /gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40,}/],
  ['AWS', /AKIA[A-Z0-9]{16}/],
  ['maxfiy kalit fayli', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

function git(...args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
}

// The real values from .env.local, so that a key of any other service is found too.
function readLocalSecrets() {
  const file = join(ROOT, '.env.local');
  if (!existsSync(file)) return [];
  return [...readFileSync(file, 'utf8').matchAll(/^\s*[\w.]+\s*=\s*["']?([^"'\r\n]+)/gm)]
    .map((match) => match[1].trim())
    .filter((value) => value.length >= MIN_SECRET_LENGTH);
}

const localSecrets = readLocalSecrets();

function findSecret(text) {
  const pattern = PATTERNS.find(([, expression]) => expression.test(text));
  if (pattern) return pattern[0];
  return localSecrets.some((secret) => text.includes(secret)) ? '.env.local qiymati' : null;
}

function isEnvFile(path) {
  return /^\.env(\.|$)/.test(basename(path)) && basename(path) !== '.env.example';
}

const checksAll = process.argv.includes('--all');
const paths = (
  checksAll
    ? git('ls-files', '-z')
    : git('diff', '--cached', '--name-only', '--diff-filter=d', '-z')
)
  .split('\0')
  .filter(Boolean);

// Only names and kinds are printed, never the secret itself.
const problems = paths.flatMap((path) => {
  if (isEnvFile(path)) return [`${path}: .env fayli Git'ga qo'shilmaydi`];
  const kind = findSecret(git('show', `:${path}`));
  return kind ? [`${path}: maxfiy kalit (${kind})`] : [];
});

if (checksAll) {
  const kind = findSecret(git('log', '--all', '-p', '--no-color'));
  if (kind) problems.push(`Git tarixi: maxfiy kalit (${kind}). Kalitni darhol almashtiring`);
}

if (problems.length > 0) {
  console.error(["To'xtatildi, maxfiy ma'lumot topildi:", ...problems].join('\n  '));
  process.exit(1);
}
console.log(`Maxfiy kalit topilmadi (${paths.length} ta fayl tekshirildi).`);
