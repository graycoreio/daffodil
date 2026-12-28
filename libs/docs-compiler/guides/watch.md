---
description: Rebuild your docs each time a source file changes with the watch mode of the Daffodil docs compiler, from the CLI or a script.
---

# Watch mode

Watch mode builds the docs, then builds them again each time a source file changes. Use it while you write docs.

## Run it

```bash
npx daff-docs-compiler watch --config docs.config.ts
```

It prints a line for each build, and keeps running until you stop it. This is the output after a change to one guide, and then to a guide whose title was removed and added back:

```text
docs: 8 written, 0 removed, 3 of 3 files read, 3 rendered in 29ms
docs: 3 written, 0 removed, 1 of 3 files read, 1 rendered in 3ms
/guides/setup.md is missing a title. Start the file with a "# Title" line.
docs: 0 written, 0 removed, 1 of 3 files read, 0 rendered in 2ms
```

When a build fails, the docs of the last build stay in the `outDir`, and the next change starts a new build.

Restart the command after you change the docs config or a builder of your own. It doesn't load them again.

Watch mode doesn't render the [Open Graph images](/libs/docs-compiler/guides/docs-config.md#opengraph).

## What starts a build

- A change to a file that the docs are made from, such as a guide or a TypeScript file of the API docs.
- A new or deleted file of the same kind in the folders of your sources, such as another `.md` file.
- A change to a file that a plugin lists in its [`watch`](/libs/docs-compiler/guides/plugin-hooks.md#watch) hook.

Changes in `node_modules`, the `outDir`, and folders whose name starts with a dot are ignored.

Only one build runs at a time. If files change during a build, one more build runs after it.

Builds after the first only do the work for what changed. Refer to [Caches in memory](/libs/docs-compiler/guides/caching.md#caches-in-memory).

## Use it in a script

The `watch` method of a compiler does the same from your own script. It resolves after the first build:

```ts
import {
  daffDocsCreateCompiler,
  daffDocsLoadConfig,
} from '@daffodil/docs-compiler';

const config = await daffDocsLoadConfig('docs.config.ts', process.cwd());

const compiler = daffDocsCreateCompiler(config);

const watcher = await compiler.watch({
  onBuild: ({ written }) => console.log(`${written.length} files written`),
  onError: (error) => console.error(error),
});

// stops watching, after a running build finishes
await watcher.close();
```

While the compiler is watching, it builds the docs itself, so `compiler.build()` throws an error. Close the watcher first.

| Option       | Default | Description                                                                                                                                                     |
| ------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onBuild`    | None    | Called after each build that succeeds, including the first                                                                                                      |
| `onError`    | None    | Called when a build fails. Watching continues                                                                                                                   |
| `debounceMs` | `50`    | How many milliseconds to wait for more changes before a build                                                                                                   |
| `watchAfter` | None    | A promise to wait for before watching starts. Use it when something else starts at the same time, such as a dev server, so that they don't slow each other down |

The first build is skipped if [nothing changed](/libs/docs-compiler/guides/caching.md#skipped-builds). To build anyway, create the compiler with `{ force: true }`.

After a skipped build, the caches are still empty, so the watcher builds once in the background to fill them. It calls `onBuild` for that build only if the docs or the warnings changed.
