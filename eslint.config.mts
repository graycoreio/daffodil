import markdown from '@eslint/markdown';
import { defineConfig, globalIgnores } from "eslint/config";
import { angularEslintConfig, baseEslintConfig, jestEslintConfig, typescriptEslintConfig } from './dist/eslint-config';
import {config as packageJsonEslintConfig, rules as daffPackagesRules} from './dist/eslint/daff-packages'

/**
 * The options of the `no-restricted-imports` rule for every TypeScript file.
 * A config that sets the rule again for some files spreads these into its own options,
 * because the later options replace these for those files.
 */
export const restrictedImports = {
  paths: [
    {
      name: 'rxjs/Rx',
      message: 'Please import directly from "rxjs" instead',
    },
  ],
  patterns: [
    {
      group: ['libs/**', 'apps/**'],
      message: 'Use relative imports or public @daffodil package imports instead of repository-root paths.',
    },
  ],
};

export default defineConfig([
  globalIgnores([
    "node_modules",
    '**/CHANGELOG.md',
    // only the TypeScript code blocks of a markdown file are linted
    '**/*.md/*.html',
  ]),
  baseEslintConfig,
  typescriptEslintConfig,
  angularEslintConfig,
  jestEslintConfig,
  packageJsonEslintConfig,
  {
    files: ['**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        restrictedImports,
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'TSEnumDeclaration[const=true]',
          message: 'Use a regular enum. Apps with isolatedModules on cannot read a const enum from the published declarations.',
        },
      ],
    },
  },
  {
    // the contract entry points of @daffodil/docs-compiler are imported by sites in the browser,
    // so they can only import each other's files.
    files: [
      '**/libs/docs-compiler/src/contract/**/*.ts',
      '**/libs/docs-compiler/src/builders/*/contract/**/*.ts',
    ],
    ignores: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?!\\.\\.?(/|$))',
              message: 'The contract entry points run in the browser. Import only their own files, not Node.js modules or packages.',
            },
          ],
        },
      ],
      'import/no-restricted-paths': [
        'error',
        {
          basePath: import.meta.dirname,
          zones: [
            {
              target: [
                './libs/docs-compiler/src/contract',
                './libs/docs-compiler/src/builders/angular-components/contract',
                './libs/docs-compiler/src/builders/color-palettes/contract',
              ],
              from: '.',
              except: [
                './libs/docs-compiler/src/contract',
                './libs/docs-compiler/src/builders/angular-components/contract',
                './libs/docs-compiler/src/builders/color-palettes/contract',
              ],
              message: 'The contract entry points run in the browser. Import only their own files.',
            },
          ],
        },
      ],
    },
  },
  {
    // the Angular builders of @daffodil/docs run in Node and its entry points run in the browser,
    // so neither imports the other.
    files: ['**/libs/docs/**/*.ts'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          basePath: import.meta.dirname,
          zones: [
            {
              target: ['./libs/docs/src', './libs/docs/testing'],
              from: './libs/docs/builders',
              message: 'The builders run in Node. The Angular entry points cannot import them.',
            },
            {
              target: './libs/docs/builders',
              from: ['./libs/docs/src', './libs/docs/testing'],
              message: 'The builders run in Node. Import the compiler from @daffodil/docs-compiler, not the Angular entry points.',
            },
          ],
        },
      ],
    },
  },
  {
    // in this repository, Nx loads the builders from their sources with the type stripping of Node.js,
    // which has no angle-bracket assertions and does not drop imports that are only used as types.
    files: ['**/libs/docs/builders/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      '@typescript-eslint/consistent-type-assertions': [
        'error',
        {
          assertionStyle: 'as',
        },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['**/*.md'],
    plugins: {
      markdown,
    },
    processor: 'markdown/markdown',
  },
  {
    // the `ts` code blocks of a markdown file, which the processor names `<file>.md/<index>.ts`.
    // They keep the style rules of the TypeScript source.
    // The rules below are off because a code block is a part of a file, not a whole one.
    files: ['**/*.md/*.ts'],
    linterOptions: {
      // a code block can show an ESLint comment as an example
      reportUnusedDisableDirectives: 'off',
    },
    plugins: {
      // a code block of a README can name these rules in an ESLint comment
      'daff-packages': { rules: daffPackagesRules },
    },
    rules: {
      '@typescript-eslint/no-shadow': 'off',
      'daff-packages/graphql-key-fields': 'off',
      'daff-packages/graphql-known-fields': 'off',
      'import/no-restricted-paths': 'off',
      'no-console': 'off',
      'unused-imports/no-unused-imports': 'off',
    },
  },
]);
