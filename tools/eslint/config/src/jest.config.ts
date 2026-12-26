import { defineConfig } from 'eslint/config';
import jasminePlugin from 'eslint-plugin-jasmine';
import jestPlugin from 'eslint-plugin-jest';

import { importTypescriptConfig } from './import-plugin.js';

export const jestEslintConfig = defineConfig([
  {
    files: ['**/*.spec.ts'],
    extends: [
      importTypescriptConfig,
      jasminePlugin.configs.recommended,
    ],
    plugins: {
      jasmine: jasminePlugin,
      jest: jestPlugin,
    },
    rules: {
      'jasmine/new-line-before-expect': 'off',
      // replaced by the `no-restricted-syntax` selector below,
      // which allows the assertion callback of a `TestScheduler`
      'jasmine/no-expect-in-setup-teardown': 'off',
      'jasmine/no-spec-dupes': ['warn', 'branch'],
      'jasmine/no-suite-dupes': ['warn', 'branch'],
      'jest/max-nested-describe': ['warn', { max: 4 }],
      'no-restricted-syntax': [
        'warn',
        {
          selector: 'CallExpression[callee.name=/^(before|after)(Each|All)$/] CallExpression[callee.name=/^expect(Async)?$/]:not(NewExpression[callee.name="TestScheduler"] *)',
          message: 'Unexpected `expect` in a setup or teardown function.',
        },
      ],
    },
  },
]);
