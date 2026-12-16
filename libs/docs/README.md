# @daffodil/docs

`@daffodil/docs` contains utilities useful for generating documentation pages.

## Installation

To install `@daffodil/docs`, use the following commands in your terminal.

Install with npm:

```bash
npm install @daffodil/docs --save
```

Install with yarn:

```bash
yarn add @daffodil/docs
```

## Angular builders

The package has Angular builders that run [`@daffodil/docs-compiler`](../docs-compiler/README.md) from a docs config. They work with the Angular CLI and with Nx.

| Builder                      | What it does                                                                                                |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `@daffodil/docs:compile`     | Compiles the docs once, like `daff-docs-compiler build`, or in watch mode, like `daff-docs-compiler watch`. |
| `@daffodil/docs:dev-server`  | Compiles the docs, watches their sources, and runs the Angular dev server, all in one process.              |
| `@daffodil/docs:application` | Compiles the docs, then builds the app with `@angular/build:application`, with the docs as assets.          |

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

Paths in the options are relative to the workspace root. Without `config` or `docsConfig`, the builder looks for `docs.config.ts`, `docs.config.mts`, `docs.config.mjs`, `docs.config.js`, and then `docs.config.json` in the root of the project.

### compile

| Option         | Description                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| `config`       | The docs config file.                                                                                |
| `watch`        | Compiles the docs again when a source file changes, until you stop the builder. Defaults to `false`. |
| `outDir`       | The folder to write the docs to, instead of the `outDir` of the config.                              |
| `skipOgImages` | Doesn't render the Open Graph images. Defaults to `false`. Watch mode never renders them.            |
| `force`        | Compiles the docs even if they are up to date. Defaults to `false`.                                  |

If the docs in the `outDir` are up to date, the compiler skips the build and says so. Refer to [Caching](/libs/docs-compiler/guides/caching.md). The Open Graph images are rendered either way. A build that fails prints its error. Without `watch`, the builder then fails. In watch mode, it keeps watching, and it loads the docs config again when the config changes, as `dev-server` does.

### dev-server

`dev-server` takes every option of `@angular/build:dev-server`, and `docsConfig`. Its schema is the schema of `@angular/build:dev-server` with `docsConfig` added. The build makes it from the installed `@angular/build`, so it always lists the options of that version.

The docs compile in a worker thread, so the dev server starts at once and doesn't wait for them. If the docs are up to date, the first docs build is skipped. If they aren't, the dev server reloads the page once they're written, as it does after any change. Only docs that were never built hold up the dev server until the first docs build ends, since the app can import them. When you edit a source file, the docs are compiled again and the dev server reloads the page. The docs print their builds, warnings, and errors in the dev server's output. A docs build that fails doesn't stop the dev server. Stopping the builder stops the worker.

The worker loads the docs config itself. When you change the docs config, or a local module that it imports, such as a builder, the dev server loads the config again in a new worker and builds the docs with it. Angular keeps running, and the old worker keeps the docs until the new config loads. The dev server watches the config file, the modules that loading it imported, the `tsconfig.json` files that it's loaded with, and the lockfile. It updates that list after every load, so a module that the config starts to import is watched from then on.

If the config fails to load, for example because of a syntax error, the dev server prints the error and keeps the docs of the last config that loaded. Fix the file and the config loads again. The dev server can't serve a new `outDir`, since Angular reads the assets when it starts. If you change `outDir`, the dev server says so and keeps the old config until you restart it.

If the build target uses the `application` builder, the dev server serves the docs as that builder adds them to the app, and uses the build target's `docsConfig` when it has none of its own. The Angular dev server builds the app itself from the options of its build target, so the docs are compiled once, by the dev server. If the build target uses `@angular/build:application`, the dev server serves the docs only if the build target copies the `outDir` of the docs config into its assets.

### application

`application` takes every option of `@angular/build:application`, and these. Its schema is the schema of `@angular/build:application` with them added. The build makes it from the installed `@angular/build`, as it does for `dev-server`.

| Option             | Description                                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `docsConfig`       | The docs config file.                                                                                                                                        |
| `docsAssetsOutput` | Where the `outDir` of the docs config is copied to in the output of the app. Defaults to `/assets`.                                                          |
| `docsAssetsIgnore` | Globs of the files in the `outDir` that aren't copied to the app, relative to the `outDir`. For example, `docs/search-index/**` leaves out the search index. |

The builder compiles the docs and renders the Open Graph images, as `compile` does. It then builds the app with the `outDir` of the docs config added to the assets. The compiler's manifest and fingerprint, `.docs-compiler.json` and `.docs-compiler-fingerprint.json` in the `outDir`, are always left out of the assets, since only the compiler reads them. Like `compile`, the builder skips the docs build when the docs are up to date. A docs build that fails prints its error, and the app isn't built. With `watch`, the app is built again when its sources change, but the docs aren't. Use `dev-server` to work on the docs.

If the app is prerendered with the `prerender` option, the builder adds the routes file of the docs, the `routesFile` of the docs config in its `outDir`, as the prerender `routesFile`. Angular ignores `prerender` when the app sets `outputMode`. Then the server routes of the app list the routes to prerender, and they can read the routes file themselves.

### In this repo

The builders are Node.js code in `builders/`, outside the Angular entry points. `build` compiles them with `tsc` into `dist/docs/builders`, after ng-packagr builds the entry points, and copies `builders.json` and the schemas next to them. Lint keeps the entry points and the builders from importing each other. `test` runs the karma specs of the entry points and the vitest specs of the builders.

In the repo, Nx runs the builders from their TypeScript sources, so a target can use them before `@daffodil/docs` is built. The root `tsconfig.json` maps `@daffodil/docs` to `libs/docs` first and to `dist/docs` second. Nx takes the first path that is a project, reads the `builders` field of `libs/docs/package.json`, and loads each `builder.ts` with the type stripping of Node.js. TypeScript and the bundlers find no entry point in `libs/docs`, so they still use `dist/docs`. The entry files are named `builder.ts`, not `index.ts`, because Nx would look for an `index.ts` in `src/`, the Angular entry point.

Node.js runs the sources as they are, so they follow its rules for TypeScript:

- Relative imports end in `.ts`. `tsc` rewrites them to `.js` in `dist`.
- The code only uses syntax that can be erased, such as `as` assertions and `import type`. `tsc` and lint check this.
- `builders/package.json` makes the sources ES modules. `tsc` compiles them to CommonJS, and `build` copies `builders-package.json` to `dist/docs/builders/package.json` to mark them as CommonJS there.

The builders import `@daffodil/docs-compiler` by name, and Node.js resolves it from `node_modules`. So the compiler's `build` links `node_modules/@daffodil/docs-compiler` to `dist/docs-compiler`. A target that uses the builders depends on `@daffodil/docs:build`, which builds the compiler first.
