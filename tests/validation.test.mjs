import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanAiKey, validateAiKey } from '../src/core/validation.ts';

// Built at run time, so that the secret check does not take it for a real key.
const KEY = ['gsk', 'a1B2'.repeat(13)].join('_');

test('a complete Groq key is accepted', () => {
  assert.equal(validateAiKey(KEY), null);
});

test('spaces and line breaks added while copying are removed', () => {
  const copied = ` ${KEY.slice(0, 20)}\n${KEY.slice(20)} `;
  assert.equal(cleanAiKey(copied), KEY);
  assert.equal(validateAiKey(copied), null);
});

test('an empty, foreign or cut key is refused', () => {
  for (const value of ['', '   ', 'salom', KEY.slice(4), KEY.slice(0, 12), `${KEY}ў`]) {
    assert.notEqual(validateAiKey(value), null, JSON.stringify(value));
  }
});
