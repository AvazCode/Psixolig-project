const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  globalIgnores(['dist/**', '.expo/**', '.claude/**']),
  expoConfig,
  // The apostrophe is a letter in Uzbek (o', g'), so it is allowed in texts.
  { rules: { 'react/no-unescaped-entities': 'off' } },
  {
    files: ['scripts/**/*.mjs', 'tests/**/*.mjs'],
    languageOptions: { globals: { process: 'readonly', console: 'readonly', Buffer: 'readonly' } },
  },
]);
