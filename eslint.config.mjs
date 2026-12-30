import { defineConfig, globalIgnores } from 'eslint/config';
import expo from 'eslint-config-expo/flat.js';

const WHY = 'Browser-only code belongs in src/platform/.';
const browserGlobals = ['window', 'document', 'localStorage', 'sessionStorage', 'navigator', 'location'];

export default defineConfig([
  globalIgnores(['dist/**', 'dist-ios/**', '.expo/**', 'expo-env.d.ts', 'test-results/**', 'screenshots/**']),
  expo,
  {
    // Everything the app ships, except the one folder allowed to touch the browser.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/platform/**'],
    rules: {
      'no-restricted-globals': ['error', ...browserGlobals.map((name) => ({ name, message: WHY }))],
      'no-restricted-properties': [
        'error',
        ...['globalThis', 'global', 'self'].flatMap((object) =>
          browserGlobals.map((property) => ({ object, property, message: WHY })),
        ),
      ],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: '@react-native-async-storage/async-storage', message: 'Use the storage interface in src/platform/storage.' },
            { name: 'react-dom', message: WHY },
          ],
          patterns: [{ group: ['*.css', '*.scss', 'react-dom/*'], message: 'Use React Native styles, not CSS files.' }],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXOpeningElement > JSXIdentifier[name=/^[a-z]/]',
          message: 'Use React Native components, not HTML tags.',
        },
      ],
    },
  },
]);
