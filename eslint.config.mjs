// @ts-check

import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['dist/', 'coverage/', 'examples/']),
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
    rules: {
      // `isCli && progressBar.update()` is the codebase's idiom for CLI-only output.
      '@typescript-eslint/no-unused-expressions': ['error', { allowShortCircuit: true, allowTernary: true }],
      // An unused `catch (err)` binding is harmless; every other unused variable is an error.
      '@typescript-eslint/no-unused-vars': ['error', { caughtErrors: 'none' }],

      // Existing debt in code that was never linted before. Kept as warnings so `yarn lint`
      // passes; fix them in a follow-up and promote each rule back to 'error'.
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-require-imports': 'warn',
      'preserve-caught-error': 'warn',
      'prefer-const': 'warn',
      'no-useless-assignment': 'warn',
    },
  },
);
