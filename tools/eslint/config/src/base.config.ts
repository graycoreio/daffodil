import { fixupPluginRules } from '@eslint/compat';
import eslint from '@eslint/js';
import stylisticPlugin from '@stylistic/eslint-plugin';
import type { ESLint } from 'eslint';
import { defineConfig } from 'eslint/config';
import jsdocPlugin from 'eslint-plugin-jsdoc';
import modulesNewLinePlugin from 'eslint-plugin-modules-newlines';
import unusedImportsPlugin from 'eslint-plugin-unused-imports';

import { importRecommendedConfig } from './import-plugin.js';

export const baseEslintConfig = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      importRecommendedConfig,
    ],
    plugins: {
      jsdoc: jsdocPlugin,
      '@stylistic': <ESLint.Plugin><unknown>stylisticPlugin,
      'unused-imports': unusedImportsPlugin,
      // unmaintained plugin that still calls context APIs removed in ESLint 10
      'modules-newlines': fixupPluginRules(modulesNewLinePlugin),
    },
    rules: {
      '@stylistic/indent': [
        'error',
        2,
        {
          SwitchCase: 1,
        },
      ],
      '@stylistic/member-delimiter-style': [
        'error',
        {
          multiline: {
            delimiter: 'semi',
            requireLast: true,
          },
          singleline: {
            delimiter: 'semi',
            requireLast: false,
          },
        },
      ],
      '@stylistic/quotes': [
        'error',
        'single',
        {
          allowTemplateLiterals: 'always',
        },
      ],
      '@stylistic/semi': [
        'error',
        'always',
      ],
      '@stylistic/type-annotation-spacing': 'error',
      'arrow-body-style': 'error',
      'arrow-parens': 'off',
      'brace-style': [
        'error',
        '1tbs',
      ],
      'comma-dangle': [
        'error',
        'always-multiline',
      ],
      complexity: 'off',
      'constructor-super': 'error',
      curly: 'error',
      'dot-notation': 'off',
      'eol-last': 'error',
      eqeqeq: [
        'error',
        'smart',
      ],
      'guard-for-in': 'error',
      'id-blacklist': [
        'error',
        'any',
        'Number',
        'number',
        'String',
        'string',
        'Boolean',
        'boolean',
        'Undefined',
        'undefined',
      ],
      'id-match': 'off',
      'import/no-unassigned-import': [
        'error',
        {
          // an entry point that only adds fields to a model of another package has nothing to import by name
          allow: ['@daffodil/*/driver/declare'],
        },
      ],
      'import/order': [
        'error',
        {
          alphabetize: {
            caseInsensitive: false,
            order: 'asc',
          },
          groups: [
            [
              'builtin',
              'external',
            ],
            [
              'internal',
            ],
          ],
          'newlines-between': 'always',
          pathGroups: [
            {
              group: 'internal',
              pattern: '@daffodil/**',
            },
          ],
          pathGroupsExcludedImportTypes: [
            'builtin',
          ],
        },
      ],
      'jsdoc/check-alignment': 'error',
      'jsdoc/no-types': 'error',
      'max-classes-per-file': 'off',
      'max-len': 'off',
      'modules-newlines/import-declaration-newline': 'warn',
      'modules-newlines/export-declaration-newline': 'warn',
      'new-parens': 'error',
      'no-bitwise': 'error',
      'no-caller': 'error',
      'no-cond-assign': 'error',
      'no-console': [
        'error',
        {
          allow: [
            'Console',
            'assert',
            'clear',
            'context',
            'count',
            'countReset',
            'dir',
            'dirxml',
            'error',
            'group',
            'groupCollapsed',
            'groupEnd',
            'profile',
            'profileEnd',
            'table',
            'timeLog',
            'timeStamp',
            'warn',
          ],
        },
      ],
      'no-debugger': 'error',
      'no-empty': 'off',
      'no-eval': 'error',
      'no-fallthrough': 'error',
      'no-invalid-this': 'off',
      'no-multiple-empty-lines': 'off',
      'no-new-wrappers': 'error',
      'no-shadow': 'off',
      'no-throw-literal': 'error',
      'no-trailing-spaces': 'error',
      'no-undef-init': 'error',
      'no-underscore-dangle': 'off',
      'no-unsafe-finally': 'error',
      'no-unused-labels': 'error',
      'no-use-before-define': 'off',
      'no-var': 'error',
      'object-curly-newline': [
        'error',
        {
          ExportDeclaration: {
            minProperties: 2,
            multiline: true,
          },
          ImportDeclaration: {
            minProperties: 2,
            multiline: true,
          },
        },
      ],
      'object-curly-spacing': [
        'error',
        'always',
        {
          arraysInObjects: false,
          objectsInObjects: false,
        },
      ],
      'object-shorthand': 'error',
      'one-var': [
        'error',
        'never',
      ],
      'prefer-arrow-callback': [
        'error',
      ],
      'prefer-const': 'error',
      'quote-props': [
        'error',
        'as-needed',
      ],
      radix: 'error',
      'sort-keys': 'off',
      'space-before-function-paren': [
        'error',
        {
          anonymous: 'never',
          asyncArrow: 'always',
          named: 'never',
        },
      ],
      'unused-imports/no-unused-imports': 'error',
      'use-isnan': 'error',
      'valid-typeof': 'off',
    },
  },
]);
