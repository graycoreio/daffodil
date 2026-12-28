---
description: Configure the Angular CLI or Nx builders that @daffodil/commerce adds to build, serve, and test an Angular storefront with versioned drivers.
---

# Workspace configuration

Your workspace configuration, either [`angular.json`](https://angular.dev/reference/configs/workspace-config) for the Angular CLI or [`project.json`](https://nx.dev/docs/reference/project-configuration) files for Nx, defines the targets that build, serve, and test your app, and the builder each target runs. 

This guide covers the builders that `@daffodil/commerce` adds. They extend Angular's builders so that Daffodil features which need build-time configuration, such as [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers), work across building, serving, testing, and type checking your app.

## Builders

| Builder                                                         | Wraps                         | Use for                                                                                   |
| --------------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------- |
| [`@daffodil/commerce:application`](#application-builder)        | `@angular/build:application`  | Your `build` target. This is where you set `drivers`.                                     |
| [`@daffodil/commerce:dev-server`](#dev-server-builder)          | `@angular/build:dev-server`   | Your `serve` target.                                                                      |
| [`@daffodil/commerce:unit-test`](#unit-test-builder)            | `@angular/build:unit-test`    | Your `test` target.                                                                       |
| [`@daffodil/commerce:extract-i18n`](#i18n-extraction-builder)   | `@angular/build:extract-i18n` | Your `extract-i18n` target.                                                               |
| [`@daffodil/commerce:sync`](#sync-builder)                      | None                          | Writing the driver conditions into your tsconfig files and, if needed, your build target. |

## Application builder

`@daffodil/commerce:application` replaces [`@angular/build:application`](https://angular.dev/reference/configs/workspace-config#alternate-build-configurations). It takes all of the same options, plus:

| Option     | Description                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `drivers`  | The platform versions your app targets, for example `{ "magento": "2.4.7-p11" }`.                                              |
| `packages` | Globs, relative to the workspace root, for third-party driver packages that support auto versioning. Daffodil packages are always included. |

See the [`@angular/build:application` schema](https://github.com/angular/angular-cli/blob/main/packages/angular/build/src/builders/application/schema.json) and the [`@daffodil/commerce:application` schema](https://github.com/graycoreio/daffodil/blob/develop/tools/schematics/versioning/daff.schema.json).

```json
{
	"build": {
		"builder": "@daffodil/commerce:application",
		"options": {
			"drivers": {
				"magento": "2.4.7-p11"
			}
		}
	}
}
```

The builder computes the driver conditions each time it runs and adds them to the build's `conditions`.

> [!WARNING]
> Only list specific packages that you trust in `packages`. Never use a broad glob such as `**` or `@*/**` that covers all of `node_modules`. Every package that matches can add build conditions, and those conditions change which files the bundler resolves for imports across your whole application. A broad glob lets any installed dependency, including transitive dependencies you have never reviewed, decide what code ends up in your production bundle.

## Dev server builder

`@daffodil/commerce:dev-server` wraps [`@angular/build:dev-server`](https://angular.dev/tools/cli/serve), takes all of its options, and reads [`drivers`](#application-builder) and [`packages`](#application-builder) from the build target.

With `@angular/build` older than 22.3.2, it also turns off dependency prebundling, because those versions don't pass the build conditions to it. This makes the bundles of `ng serve` larger, so a build target with `budgets` in its development configuration can fail. Update `@angular/build` to 22.3.2 or later to keep prebundling on.

It uses the [`@angular/build:dev-server` schema](https://github.com/angular/angular-cli/blob/main/packages/angular/build/src/builders/dev-server/schema.json). `drivers` and `packages` are set in the [`@daffodil/commerce:application` schema](https://github.com/graycoreio/daffodil/blob/develop/tools/schematics/versioning/daff.schema.json) of the build target.

```json
{
	"serve": {
		"builder": "@daffodil/commerce:dev-server",
		"configurations": {
			"development": {
				"buildTarget": "my-app:build:development"
			}
		}
	}
}
```

## Unit test builder

`@daffodil/commerce:unit-test` wraps `@angular/build:unit-test`, takes all of its options, and reads [`drivers`](#application-builder) and [`packages`](#application-builder) from the build target.

It uses the [`@angular/build:unit-test` schema](https://github.com/angular/angular-cli/blob/main/packages/angular/build/src/builders/unit-test/schema.json). `drivers` and `packages` are set in the [`@daffodil/commerce:application` schema](https://github.com/graycoreio/daffodil/blob/develop/tools/schematics/versioning/daff.schema.json) of the build target.

```json
{
	"test": {
		"builder": "@daffodil/commerce:unit-test",
		"options": {
			"buildTarget": "my-app:build:development"
		}
	}
}
```

The builder applies the driver conditions to the test build and to the test runner, which resolves packages when your tests run. If you set `runnerConfig`, your Vitest configuration is still used.

The `vitest` runner, which is Angular's default, works with every supported version of `@angular/build`. The `karma` runner requires `@angular/build` 22.3.2 or later. With an older version, the builder fails with an error if `runner` is `karma`. See [Karma](#karma).

### Karma

Whether Karma works with automatically versioned drivers depends on the builder of your `test` target and your version of `@angular/build`:

| Test builder                                                              | `@angular/build` 22.3.2 or later | Older versions |
| ------------------------------------------------------------------------- | -------------------------------- | -------------- |
| `@daffodil/commerce:unit-test` with `runner` set to `karma`               | Works                            | Doesn't work   |
| `@angular/build:unit-test` with `runner` set to `karma`                   | Works, see [other build target builders](#other-build-target-builders) | Doesn't work |
| `@angular/build:karma` and `@angular-devkit/build-angular:karma`          | Doesn't work                     | Doesn't work   |

<!-- TODO: remove the older versions once the minimum supported @angular/build is 22.3.2 -->
Where Karma doesn't work, Angular's Karma test build doesn't get the `conditions` of your build target. As a result, every `driver/<platform>/auto` import in your tests resolves to the default entrypoint, which exports nothing, and the build fails with errors such as `Module has no exported member`.

If Karma doesn't work in your setup, update `@angular/build` to 22.3.2 or later and use the `karma` runner of the unit test builder, or move your tests to Vitest.

## i18n extraction builder

`@daffodil/commerce:extract-i18n` wraps `@angular/build:extract-i18n`, takes all of its options, and reads [`drivers`](#application-builder) and [`packages`](#application-builder) from the build target.

It uses the [`@angular/build:extract-i18n` schema](https://github.com/angular/angular-cli/blob/main/packages/angular/build/src/builders/extract-i18n/schema.json). `drivers` and `packages` are set in the [`@daffodil/commerce:application` schema](https://github.com/graycoreio/daffodil/blob/develop/tools/schematics/versioning/daff.schema.json) of the build target.

```json
{
	"extract-i18n": {
		"builder": "@daffodil/commerce:extract-i18n",
		"options": {
			"buildTarget": "my-app:build"
		}
	}
}
```

If the build target doesn't use `@daffodil/commerce:application`, the builder logs a warning and extracts messages without driver conditions.

## Sync builder

`@daffodil/commerce:sync` writes the driver conditions into your workspace files. It takes the following options:

| Option        | Description                                                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `buildTarget` | The build target to sync, in the format `project:target[:configuration]`. Defaults to the `build` target of the sync target's project.            |
| `drivers`     | The platform versions your app targets. Defaults to the `drivers` of the build target, if it uses `@daffodil/commerce:application`.               |
| `packages`    | Globs, relative to the workspace root, for third-party driver packages that support auto versioning. Only used together with `drivers`.           |

See the [`@daffodil/commerce:sync` schema](https://github.com/graycoreio/daffodil/blob/develop/tools/schematics/versioning/sync.schema.json).

If your build target uses `@daffodil/commerce:application`, the sync builder reads [`drivers`](#application-builder) and [`packages`](#application-builder) from it, so the target needs no options:

```json
{
	"sync-drivers": {
		"builder": "@daffodil/commerce:sync"
	}
}
```

With any other build target builder, set `drivers` and `packages` on the sync target. See [other build target builders](#other-build-target-builders).

Run it after you add it, and again whenever you change your platform version or upgrade Daffodil:

```bash
ng run my-app:sync-drivers
```

### TypeScript tools

TypeScript tools outside the build, such as `tsc`, your editor, the Angular Language Service, and type-aware lint rules, read your tsconfig files instead of running the builders. Without the driver conditions, they resolve `driver/<platform>/auto` imports to the default types, which export nothing, and report errors such as `Module has no exported member`.

The sync builder writes the driver conditions to `compilerOptions.customConditions`:

- If all of the project's tsconfig files extend one file inside the project's root, it writes to that file. In a new Angular CLI app, this is `tsconfig.json`.
- Otherwise, it writes to each of the project's tsconfig files, for example `tsconfig.app.json` and `tsconfig.spec.json`. It doesn't write to a `tsconfig.json` shared by other projects in the workspace.

It replaces driver conditions from an earlier run and keeps any other conditions. `customConditions` requires `moduleResolution` set to `bundler`, `node16`, or `nodenext`. The sync builder skips a tsconfig with any other setting and logs a warning.

The other builders don't change these files. They log a warning when the `customConditions` don't match `drivers`, so you know to run the sync builder again.

### Other build target builders

If you can't use `@daffodil/commerce:application`, for example because you use another builder, set [`drivers`](#sync-builder) on the sync target, and [`packages`](#sync-builder) if you use third-party drivers:

```json
{
	"sync-drivers": {
		"builder": "@daffodil/commerce:sync",
		"options": {
			"drivers": {
				"magento": "2.4.7-p11"
			}
		}
	}
}
```

> [!WARNING]
> Only list specific packages that you trust in `packages`. Never use a broad glob such as `**` or `@*/**` that covers all of `node_modules`. Every package that matches can add build conditions, and those conditions change which files the bundler resolves for imports across your whole application. A broad glob lets any installed dependency, including transitive dependencies you have never reviewed, decide what code ends up in your production bundle.

The sync builder then also writes the driver conditions into the `conditions` option of the build target. When the build target uses `@daffodil/commerce:application`, the sync builder doesn't write `conditions`, because the builder computes them each time it runs. It removes driver conditions that an earlier run wrote there.

With `@angular/build` 22.3.2 or later, Angular's own builders apply these `conditions` when they build, serve, and test your app. Older versions only apply them to the build. The following sections show each target in this setup.

#### Build target

Keep your build target on its builder, for example `@angular/build:application`. The sync builder writes one driver condition for each installed package that has automatically versioned drivers, followed by Angular's default conditions. It replaces the existing `conditions`:

```json
{
  "build": {
    "builder": "@angular/build:application",
    "options": {
      "conditions": [
        "driver-magento-2.4.7",
        "cart-magento-2.4.7",
        "module",
        "production"
      ]
    },
    "configurations": {
      "development": {
        "optimization": false,
        "conditions": [
          "driver-magento-2.4.7",
          "cart-magento-2.4.7",
          "module",
          "development"
        ]
      }
    }
  }
}
```

Once `conditions` is set, Angular no longer adds its two default conditions: `module`, and either `production` or `development`. The sync builder writes them into the list for you.

Angular uses `development` when `optimization` is off and `production` otherwise. A configuration's `conditions` replace the whole list from `options`, so the `development` configuration above, which turns `optimization` off, gets its own full list that ends in `development`.

> [!TIP]
> Don't edit these lists by hand. Run the sync builder again whenever you change your platform version, upgrade Daffodil, or change `optimization` in a configuration.

#### Serve target

With `@angular/build` 22.3.2 or later, `@angular/build:dev-server` needs no changes. It reads the `conditions` of its build target:

```json
{
  "serve": {
    "builder": "@angular/build:dev-server",
    "configurations": {
      "development": {
        "buildTarget": "my-app:build:development"
      }
    }
  }
}
```

<!-- TODO: remove once the minimum supported @angular/build is 22.3.2 -->
If your `@angular/build` is older than 22.3.2, also set `prebundle` to `false`. These versions [don't pass the build conditions to the dev server's dependency prebundling](https://github.com/angular/angular-cli/issues/34834), so `ng serve` would otherwise resolve the default driver:

```json
{
  "serve": {
    "builder": "@angular/build:dev-server",
    "options": {
      "prebundle": false
    }
  }
}
```

#### Test target

With `@angular/build` 22.3.2 or later, `@angular/build:unit-test` needs no changes. It reads the `conditions` of its build target and applies them to the test build and to the test runner, for both the `vitest` and the `karma` runner:

```json
{
  "test": {
    "builder": "@angular/build:unit-test",
    "options": {
      "buildTarget": "my-app:build:development"
    }
  }
}
```

<!-- TODO: remove once the minimum supported @angular/build is 22.3.2 -->
If your `@angular/build` is older than 22.3.2, `ng test` doesn't work with `auto` drivers in this setup. These versions of `@angular/build:unit-test` [don't pass the build conditions to Vitest](https://github.com/angular/angular-cli/issues/34835), and `@daffodil/commerce:unit-test` requires a `@daffodil/commerce:application` build target. Update `@angular/build` to 22.3.2 or later.

For Jest, or a Vitest configuration that Angular's builder doesn't run, see [tests outside the builders](#tests-outside-the-builders).

## Tests outside the builders

Jest, and Vitest configurations that Angular's builder doesn't run, resolve packages without the builders. Pass them the driver conditions with `daffCommerceConditions` from `@daffodil/commerce/conditions`. It reads [`drivers`](#application-builder) and [`packages`](#application-builder) from the `build` target of the nearest project above the directory you pass.

If your build target doesn't use `@daffodil/commerce:application`, the `drivers` are on your sync target instead. Pass its name as `target`, for example `daffCommerceConditions(__dirname, { target: 'sync-drivers' })`.

For Jest, in `jest.config.js`:

```js
const { daffCommerceConditions } = require('@daffodil/commerce/conditions');

module.exports = {
	testEnvironmentOptions: {
		customExportConditions: [...daffCommerceConditions(__dirname), 'browser'],
	},
};
```

For Vitest, in `vitest.config.mts`:

```ts
import { defineConfig } from 'vitest/config';

import { daffCommerceConditions } from '@daffodil/commerce/conditions';

export default defineConfig({
  resolve: {
    conditions: daffCommerceConditions(import.meta.dirname),
  },
});
```
