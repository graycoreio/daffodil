import { defineConfig } from 'eslint/config';
import * as jsoncParser from 'jsonc-eslint-parser';

import graphqlKeyFields from './graphql-key-fields';
import graphqlKnownFields from './graphql-known-fields';
import magentoDriverVersions from './magento-driver-versions';

export const rules = {
  'graphql-key-fields': graphqlKeyFields,
  'graphql-known-fields': graphqlKnownFields,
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
    },
    rules: { 'daff-packages/magento-driver-versions': 'error' },
  },
  {
    files: ['libs/*/driver/magento/**/*.ts', 'libs/*/magento/**/*.ts'],
    ignores: ['**/*.spec.ts', '**/testing/**'],
    plugins: {
      'daff-packages': { rules },
    },
    rules: {
      'daff-packages/graphql-key-fields': ['error', {
        platform: 'magento',
        typePolicies: 'libs/driver/magento/src/apollo/type-policies.ts',
      }],
      'daff-packages/graphql-known-fields': ['error', { platform: 'magento' }],
    },
  },
  {
    files: ['libs/*/driver/shopify/**/*.ts', 'libs/*/shopify/**/*.ts'],
    ignores: ['**/*.spec.ts', '**/testing/**'],
    plugins: {
      'daff-packages': { rules },
    },
    rules: {
      'daff-packages/graphql-known-fields': ['error', { platform: 'shopify' }],
    },
  },
]);
