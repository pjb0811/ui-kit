import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import onlyWarn from 'eslint-plugin-only-warn';
import turboPlugin from 'eslint-plugin-turbo';
import tseslint from 'typescript-eslint';

/**
 * Coding-style defaults the formatter does not enforce (shared `coding-style`
 * skill, sections E and K). `eslint-config-prettier` turns `curly` off, so
 * every config adds this after its last `eslint-config-prettier` entry.
 *
 * @type {import("eslint").Linter.Config}
 * */
export const codingStyle = {
  rules: {
    curly: ['error', 'all'],
    'no-nested-ternary': 'error',
    'no-restricted-syntax': ['error', 'TSEnumDeclaration'],
  },
};

/**
 * A shared ESLint configuration for the repository.
 *
 * @type {import("eslint").Linter.Config[]}
 * */
export const config = [
  js.configs.recommended,
  eslintConfigPrettier,
  ...tseslint.configs.recommended,
  {
    plugins: {
      turbo: turboPlugin,
    },
    rules: {
      'turbo/no-undeclared-env-vars': 'off',
    },
  },
  codingStyle,
  {
    plugins: {
      onlyWarn,
    },
  },
  {
    ignores: ['dist/**'],
  },
];
