import { defineConfig, globalIgnores } from "eslint/config";
import { angularEslintConfig, baseEslintConfig, jestEslintConfig, typescriptEslintConfig } from './dist/eslint-config';
import {config as packageJsonEslintConfig} from './dist/eslint/daff-packages'

export default defineConfig([
  globalIgnores([
    "node_modules"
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
        {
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
              ],
              from: '.',
              except: [
                './libs/docs-compiler/src/contract',
                './libs/docs-compiler/src/builders/angular-components/contract',
              ],
              message: 'The contract entry points run in the browser. Import only their own files.',
            },
          ],
        },
      ],
    },
  },
]);
