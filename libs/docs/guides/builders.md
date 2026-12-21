---
description: Compile your docs and serve them with your Angular app using the Angular CLI and Nx builders of @daffodil/docs.
---

# Angular builders

The package has Angular builders that run [`@daffodil/docs-compiler`](/libs/docs-compiler/README.md) from a [docs config](/libs/docs-compiler/guides/docs-config.md). They work with the Angular CLI and with Nx.

## Set up

| Builder                                                  | What it does                                                                                                                                     |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`@daffodil/docs:compile`](#daffodildocscompile)         | Compiles the docs once, like [`daff-docs-compiler build`](/libs/docs-compiler/README.md#cli), or in watch mode, like `daff-docs-compiler watch`. |
| [`@daffodil/docs:application`](#daffodildocsapplication) | Compiles the docs, then builds the app with `@angular/build:application`, with the docs as assets.                                               |
| [`@daffodil/docs:dev-server`](#daffodildocsdev-server)   | Compiles the docs, watches their sources, and runs the Angular dev server, all in one process.                                                   |

Add targets that use them to `angular.json`, or to `project.json` with Nx:

```json
"docs": {
  "builder": "@daffodil/docs:compile",
  "options": {
    "config": "docs.config.ts"
  }
},
"build": {
  "builder": "@daffodil/docs:application",
  "options": {
    "docsConfig": "docs.config.ts",
    "browser": "src/main.ts",
    "tsConfig": "tsconfig.app.json"
  }
},
"serve": {
  "builder": "@daffodil/docs:dev-server",
  "options": {
    "buildTarget": "my-app:build:development"
  }
}
```

Paths in the options are relative to the workspace root. Without `config` or `docsConfig`, the builder looks for `docs.config.ts`, `docs.config.mts`, `docs.config.mjs`, and then `docs.config.js` in the root of the project.

## `@daffodil/docs:compile`

Use `compile` to build the docs on their own, apart from the app. For example, run it in CI to check that the docs build, or before an app build that copies the docs into its assets itself.

### Options

| Option         | Description                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `config`       | The docs config file.                                                                                                     |
| `watch`        | Compiles the docs again when a source file changes, until you stop the builder. Defaults to `false`.                      |
| `skipOgImages` | Doesn't render the [Open Graph images](/libs/docs-compiler/guides/docs-config.md#opengraph). Defaults to `false`.         |
| `force`        | Compiles the docs even if they are [up to date](/libs/docs-compiler/guides/caching.md#build-anyway). Defaults to `false`. |

If the docs in the `outDir` are up to date, the compiler skips the build and says so. Refer to [Skipped builds](/libs/docs-compiler/guides/caching.md#skipped-builds). The Open Graph images are rendered either way. A build that fails prints its error. Without `watch`, the builder then fails. In [watch mode](/libs/docs-compiler/guides/watch.md), it keeps watching, and it loads the docs config again when the config changes, as [`dev-server`](#daffodildocsdev-server) does.

## `@daffodil/docs:application`

Use `application` to build an app that ships its docs. It replaces both the `compile` step before the app build and the assets entry that copies the docs into the app.

### Options

`application` takes every option of [`@angular/build:application`](https://angular.dev/tools/cli/build), and these. Its schema is the schema of `@angular/build:application` with them added. The build makes it from the installed `@angular/build`.

| Option             | Description                                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `docsConfig`       | The docs config file.                                                                                                                                        |
| `docsAssetsOutput` | Where the `outDir` of the docs config is copied to in the output of the app. Defaults to `/assets`.                                                          |
| `docsAssetsIgnore` | Globs of the files in the `outDir` that aren't copied to the app, relative to the `outDir`. For example, `docs/search-index/**` leaves out the search index. |

The builder:

- Compiles the docs and renders the Open Graph images, as [`compile`](#daffodildocscompile) does.
- Adds the `outDir` of the docs config to the assets of the app.
- Prerenders the doc pages when you set [`prerender`](https://angular.dev/guide/ssr).

## `@daffodil/docs:dev-server`

Use `dev-server` to work on an app and its docs together. One command serves the app and rebuilds the docs as you edit them, so you don't need a separate docs process.

### Options

`dev-server` takes every option of [`@angular/build:dev-server`](https://angular.dev/tools/cli/serve), and this one. Its schema is the schema of `@angular/build:dev-server` with it added.

| Option       | Description                                                                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docsConfig` | The docs config file. If it's left out and the build target uses the [`application`](#daffodildocsapplication) builder, the build target's `docsConfig` is used. |

The dev server starts without waiting for the docs. When you edit a doc, its source, or the docs config, the docs are compiled again and the page reloads. If you change the [`outDir`](/libs/docs-compiler/guides/docs-config.md#outdir) of the docs config, restart the dev server.

Point the build target at the [`application`](#daffodildocsapplication) builder, so the app gets the docs as assets. If it uses `@angular/build:application` instead, add the `outDir` of the docs config to its assets.
