import { defineConfig } from 'eslint/config';
import jasminePlugin from 'eslint-plugin-jasmine';
import jestPlugin from 'eslint-plugin-jest';

import { importTypescriptConfig } from './import-plugin.js';
import { noExpectInSetupTeardown } from './no-expect-in-setup-teardown.js';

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
      'daff-jasmine': {
        rules: {
          'no-expect-in-setup-teardown': noExpectInSetupTeardown,
        },
      },
    },
    rules: {
      'jasmine/new-line-before-expect': 'off',
      // replaced by `daff-jasmine/no-expect-in-setup-teardown`,
      // which allows the assertion callback of a `TestScheduler`
      'jasmine/no-expect-in-setup-teardown': 'off',
      'daff-jasmine/no-expect-in-setup-teardown': 'warn',
      'jasmine/no-spec-dupes': ['warn', 'branch'],
      'jasmine/no-suite-dupes': ['warn', 'branch'],
      'jest/max-nested-describe': ['warn', { max: 4 }],
    },
  },
]);
