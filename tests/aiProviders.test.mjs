import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildChatRequest,
  buildKeyRequest,
  buildModelsRequest,
  cleanBaseUrl,
  cleanKey,
  detectProvider,
  extractJson,
  getProvider,
  getServiceName,
  isConnection,
  pickModel,
  PROVIDERS,
  readModels,
  readReply,
  validateBaseUrl,
  validateKey,
} from '../src/core/aiProviders.ts';

// Built at run time, so that the secret check does not take them for real keys.
const createKey = (start, tail = 'a1B2'.repeat(12)) => [start, tail].join('');
const PROMPT = { system: 'S', user: 'U', temperature: 0.3, effort: 'low', maxTokens: 1000 };
const connect = (providerId, change = {}) => ({
  providerId,
  key: 'secret',
  model: 'm',
  baseUrl: '',
  ...change,
});

test('the service is recognised from the key', () => {
  const expected = {
    [createKey('gsk_')]: 'groq',
    [createKey('sk-ant-api03-')]: 'anthropic',
    [createKey('sk-or-v1-')]: 'openrouter',
    [createKey('sk-proj-')]: 'openai',
    [createKey('sk-', '0a'.repeat(16))]: 'deepseek',
    [createKey('xai-')]: 'xai',
    [createKey('AIza')]: 'gemini',
    [createKey('AQ.')]: 'gemini',
    [createKey('')]: null,
  };
  for (const [key, id] of Object.entries(expected)) assert.equal(detectProvider(` ${key}\n`), id);
});

test('a key is cleaned and its shape is checked', () => {
  const key = createKey('gsk_');
  assert.equal(cleanKey(` ${key.slice(0, 9)}\n${key.slice(9)} `), key);
  assert.equal(validateKey(key, 'groq'), null);
  for (const value of ['', '  ', 'gsk_a1B2', `${key}ў`]) {
    assert.notEqual(validateKey(value, 'groq'), null, JSON.stringify(value));
  }
  assert.equal(validateKey('', 'custom'), null);
});

test('a key is never sent over plain http, except to a local address', () => {
  for (const url of [
    'https://api.example.com/v1',
    'http://localhost:11434/v1',
    'http://192.168.1.5:1234/v1',
  ]) {
    assert.equal(validateBaseUrl(url), null, url);
  }
  for (const url of [
    '',
    'api.example.com',
    'http://api.example.com/v1',
    'http://localhost.example.com/v1',
    'http://10.0.0.1.example.com/v1',
    'https://user@example.com/v1',
    'javascript:alert(1)',
  ]) {
    assert.notEqual(validateBaseUrl(url), null, url);
  }
  assert.equal(cleanBaseUrl(' https://a.uz/v1/chat/completions/ '), 'https://a.uz/v1');
});

test('models that cannot chat are left out', () => {
  const data = {
    data: [
      { id: 'models/gemini-3.8-flash' },
      { id: 'gemini-embedding-2' },
      { id: 'whisper-large-v3' },
      { id: 'gpt-oss-120b:batch' },
      { id: 'gpt-6-sol' },
      null,
      {},
    ],
  };
  assert.deepEqual(readModels(data), ['gemini-3.8-flash', 'gpt-6-sol']);
  assert.deepEqual(readModels(null), []);
});

test('the preferred model is taken, then the newest similar one, then any', () => {
  const openai = getProvider('openai');
  assert.equal(pickModel(openai, ['gpt-9-sol', 'gpt-6.2-sol']), 'gpt-6.2-sol');
  assert.equal(pickModel(openai, ['gpt-9-sol', 'gpt-10-sol', 'gpt-10-sol-pro']), 'gpt-10-sol');
  assert.equal(pickModel(openai, ['other']), 'other');
  assert.equal(pickModel(openai, []), null);
});

test('each service gets the key in its own header', () => {
  for (const { id, isAnthropic } of PROVIDERS) {
    const { headers } = buildChatRequest(connect(id), PROMPT);
    assert.equal(isAnthropic ? headers['x-api-key'] : headers.Authorization?.slice(7), 'secret');
    assert.equal('Authorization' in headers, !isAnthropic);
  }
  const local = connect('custom', { key: '', baseUrl: 'http://localhost:1/v1' });
  assert.equal('Authorization' in buildModelsRequest(local).headers, false);
});

test('requests follow the format of the service', () => {
  const groq = buildChatRequest(connect('groq'), PROMPT);
  assert.equal(groq.url, 'https://api.groq.com/openai/v1/chat/completions');
  assert.deepEqual(groq.body, {
    model: 'm',
    messages: [
      { role: 'system', content: 'S' },
      { role: 'user', content: 'U' },
    ],
    response_format: { type: 'json_object' },
    reasoning_effort: 'low',
    temperature: 0.3,
    max_completion_tokens: 1000,
  });

  const claude = buildChatRequest(connect('anthropic'), PROMPT);
  assert.equal(claude.url, 'https://api.anthropic.com/v1/messages');
  assert.equal(claude.body.system, 'S');
  assert.equal('temperature' in claude.body, false);

  const plain = buildChatRequest(connect('openai'), PROMPT, true);
  assert.deepEqual(Object.keys(plain.body), ['model', 'messages']);
});

test('a key is checked separately where the list of models is public', () => {
  assert.equal(buildKeyRequest(connect('openrouter')).url, 'https://openrouter.ai/api/v1/key');
  assert.equal(buildKeyRequest(connect('groq')), null);
});

test('the answer is found in every format', () => {
  assert.equal(readReply({ choices: [{ message: { content: ' a ' } }] }), 'a');
  assert.equal(
    readReply({
      content: [
        { type: 'thinking', thinking: 'x' },
        { type: 'text', text: 'b' },
      ],
    }),
    'b',
  );
  const parts = [{ type: 'thinking' }, { type: 'text', text: 'c' }];
  assert.equal(readReply({ choices: [{ message: { content: parts } }] }), 'c');
  assert.equal(readReply({ stop_reason: 'refusal', content: [{ type: 'text', text: 'd' }] }), '');
  for (const value of [null, {}, { choices: [] }, { choices: [{ message: null }] }]) {
    assert.equal(readReply(value), '');
  }
});

test('JSON is found inside Markdown and after thinking', () => {
  for (const text of [
    '{"ok":true}',
    '```json\n{"ok":true}\n```',
    'Mana: {"ok":true} Tayyor.',
    '<think>{a}</think>{"ok":true}',
  ]) {
    assert.deepEqual(extractJson(text), { ok: true }, text);
  }
  for (const text of ['', 'salom', '[1]', '{"ok":', 'null']) assert.equal(extractJson(text), null);
});

test('a damaged or unsafe saved connection is not used', () => {
  assert.equal(isConnection(connect('groq')), true);
  for (const value of [
    null,
    'text',
    connect('unknown'),
    connect('groq', { model: '' }),
    connect('groq', { key: undefined }),
    connect('custom', { baseUrl: 'http://example.com' }),
  ]) {
    assert.equal(isConnection(value), false);
  }
});

test('the user sees where the answers go', () => {
  assert.equal(getServiceName(connect('gemini')), 'Google Gemini');
  assert.equal(getServiceName(connect('custom', { baseUrl: 'https://ai.uz/v1' })), 'ai.uz');
});
