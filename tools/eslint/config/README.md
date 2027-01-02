# @daffodil/eslint-config

`@daffodil/eslint-config` is the ESLint config that the Daffodil team lints its own Angular code with. You can extend it in an Angular project to get the same code style.

## Installation

Install with npm:

```bash
npm install @daffodil/eslint-config --save-dev
```

Install with yarn:

```bash
yarn add @daffodil/eslint-config --dev
```

## Usage

The package exports [flat configs](https://eslint.org/docs/latest/use/configure/configuration-files), so it needs an `eslint.config` file and doesn't work with `.eslintrc`. Assuming that you already lint your project with ESLint, add the configs to your `eslint.config.mts`:

```ts
import { defineConfig } from 'eslint/config';

import {
  angularEslintConfig,
  baseEslintConfig,
  jestEslintConfig,
  typescriptEslintConfig,
} from '@daffodil/eslint-config';

export default defineConfig([
  baseEslintConfig,
  typescriptEslintConfig,
  angularEslintConfig,
  jestEslintConfig,
]);
```

Upon adding the configs, run `npx eslint .` and ESLint reports your code against Daffodil's style.

## Configs

Each config only applies to the files that it lists, so you can leave out the ones that your project has no use for.

| Config                   | Files                     | Rules                                                                                                                        |
| ------------------------ | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `baseEslintConfig`       | `**/*.ts`                 | The recommended rules of ESLint, with rules for formatting, imports, and JSDoc.                                              |
| `typescriptEslintConfig` | `**/*.ts`                 | The recommended rules of [typescript-eslint](https://typescript-eslint.io), with rules for naming and types.                 |
| `angularEslintConfig`    | `**/*.ts` and `**/*.html` | The recommended rules of [angular-eslint](https://github.com/angular-eslint/angular-eslint) for components and templates.    |
| `jestEslintConfig`       | `**/*.spec.ts`            | The recommended rules of [eslint-plugin-jasmine](https://github.com/tlvince/eslint-plugin-jasmine), for Jasmine style specs. |

To change a rule, add a config of your own after the ones of this package, since a later config overrides an earlier one:

```ts
import { defineConfig } from 'eslint/config';

import { baseEslintConfig } from '@daffodil/eslint-config';

export default defineConfig([
  baseEslintConfig,
  {
    files: ['**/*.ts'],
    rules: {
      '@stylistic/quotes': ['error', 'double'],
    },
  },
]);
```
