import nx from '@nx/eslint-plugin';
import { ESLint } from 'eslint';
import { defineConfig } from 'eslint/config';
import * as jsoncParser from 'jsonc-eslint-parser';

import magentoDriverVersions from './magento-driver-versions';

export const rules = {
  'magento-driver-versions': magentoDriverVersions,
};

export const config = defineConfig([
  {
    files: ['libs/*/package.json'],
    languageOptions: {
      parser: jsoncParser,
    },
    plugins: {
      'daff-packages': { rules },
      '@nx': <ESLint.Plugin><unknown>nx,
    },
    rules: { 'daff-packages/magento-driver-versions': 'error' },
  },
  {
    files: ['libs/*/package.json'],
    // these packages are private and are not published to npm
    ignores: [
      'libs/branding/package.json',
      'libs/design-examples/package.json',
      'libs/docs/package.json',
      'libs/docs-compiler/package.json',
      'libs/docs-utils/package.json',
      'libs/storefront-examples/package.json',
    ],
    rules: {
      '@nx/dependency-checks': ['error', {
        // every version in a lib's package.json is a placeholder that is replaced at release
        checkVersionMismatches: false,
        // ng-packagr output imports tslib helpers and modern-normalize is imported from SCSS,
        // so neither shows up in the TypeScript sources
        ignoredDependencies: ['tslib', 'modern-normalize'],
        // tooling that runs in the repo and is not part of the published package
        ignoredFiles: [
          '{projectRoot}/eslint.config.mts',
          '{projectRoot}/test.ts',
          'libs/design/scss/test_scss.js',
          'libs/driver/shopify-codegen.config.ts',
        ],
      }],
    },
  },
]);
