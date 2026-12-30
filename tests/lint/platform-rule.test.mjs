// Proves the src/platform/ rule really fires, so a green lint run means something.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ESLint } from 'eslint';

const eslint = new ESLint();
const errors = async (code, filePath) => {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.filter((m) => m.ruleId?.startsWith('no-restricted')).map((m) => m.ruleId);
};

const forbidden = {
  'window': ['export const w = window.innerWidth;', 'no-restricted-globals'],
  'document': ['export const t = document.title;', 'no-restricted-globals'],
  'localStorage': ["localStorage.setItem('a', 'b');", 'no-restricted-globals'],
  'globalThis.window': ['export const w = globalThis.window;', 'no-restricted-properties'],
  'an HTML tag': ['export const A = () => <div />;', 'no-restricted-syntax'],
  'a CSS file': ["import './a.css';", 'no-restricted-imports'],
  'AsyncStorage directly': ["import S from '@react-native-async-storage/async-storage'; S.clear();", 'no-restricted-imports'],
};

for (const [name, [code, rule]] of Object.entries(forbidden)) {
  test(`${name} is rejected in src/ui and allowed in src/platform`, async () => {
    assert.deepEqual(await errors(code, 'src/ui/example.tsx'), [rule]);
    assert.deepEqual(await errors(code, 'src/platform/example.tsx'), []);
  });
}
