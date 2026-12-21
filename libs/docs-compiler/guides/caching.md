---
description: Learn how the Daffodil docs compiler skips unchanged builds and caches docs in memory, including Open Graph images.
---

# Caching

The compiler avoids repeating work in two ways:

|                    | Skipped builds                                                   | Caches in memory                                                                                    |
| ------------------ | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| What it saves      | The whole build, if nothing changed                              | The work for the docs that didn't change                                                            |
| When it helps      | The first build of a process, such as `daff-docs-compiler build` | Every later build of the same process, such as in [watch mode](/libs/docs-compiler/guides/watch.md) |
| Where it is stored | `.docs-compiler-fingerprint.json` in the `outDir`                | In memory, until the process ends                                                                   |

A new `daff-docs-compiler build` starts with empty caches. So it either skips the build, or builds all docs.

## Skipped builds

After a build, the compiler saves a fingerprint: a hash of every file that the build read, and of every file that it wrote. The next process compares the hashes with the files on disk. If they are all the same, the docs are up to date, and it skips the build:

```text
docs: up to date, checked the inputs and 6 outputs in 5ms
```

### Sample

This is part of the `.docs-compiler-fingerprint.json` of a site with two guides:

<!-- prettier-ignore -->
```json
{
  "compiler": {
    "version": "1.0.0",
    "code": "f28a6279bfd5d3ca7cc29bc2b47b96a04829bb31",
    "typescript": "6.0.3"
  },
  "files": {
    "docs.config.mjs": "868a697a2ba3939a9ae338ba1296809c5c00c4c0",
    "guides/intro.md": "292677366dc2b75336ed4a1dcb2cb68c2e329df8",
    "guides/setup.md": "e4b950f3091b26d2f8fdb8a7974a3a938c5affcb",
    "package-lock.json": "5f36b2ea290645ee34d943220a14b54ee5ea5be5"
  },
  "outputs": {
    "guides/intro.json": "39cd0184512d950631bca43b70511576ceb89979",
    "guides/setup.json": "ce653f6de2152eac5e4353373a1d73598dfe73aa"
  }
}
```

Don't edit the file or commit it. If you delete it, the next build runs in full and writes it again.

### What starts a build

A build runs if any of these changed:

- A file that the docs are made from, such as a guide or a TypeScript file of the API docs. Adding or removing one counts too.
- The docs config, a file that it imports, such as your own builder, or its `tsconfig.json`.
- The lockfile, such as `package-lock.json`. It stands in for everything in `node_modules`.
- The version of the compiler or of TypeScript.
- A file in the `outDir` that the compiler wrote. If you delete or edit one, the build writes it again.

Only the content counts. A file that you save without changes doesn't start a build.

### What turns it off

Every build runs in full if the compiler can't know all the files that the docs depend on:

- A builder or a plugin of your own doesn't set `cacheable`. Refer to [Skip builds when nothing changed](/libs/docs-compiler/guides/write-a-builder.md#skip-builds-when-nothing-changed).
- There is no lockfile in the root or in a folder above it.
- Your script didn't load the config with `daffDocsLoadConfig`, or changed its collections or plugins afterward.

Import the modules of a builder at the top of its file. The compiler doesn't know about a module that a builder imports later, during a build.

The [Open Graph images](/libs/docs-compiler/guides/docs-config.md#opengraph) are never skipped. `daff-docs-compiler build` renders them every time.

### Build anyway

Pass `--force` to the command, or `force` to the function:

```bash
npx daff-docs-compiler build --force
```

```ts
await daffDocsCreateCompiler(config, { force: true }).build();
```

### Find out why a build ran

Set `NODE_DEBUG=daff-docs`. The compiler then prints the first thing that changed:

```bash
NODE_DEBUG=daff-docs npx daff-docs-compiler build
```

```text
docs: building, since guides/intro.md changed
```

## Caches in memory

When one process builds more than once, it keeps the results of the last build:

| Cache    | What it keeps                          | When the work is done again                                             |
| -------- | -------------------------------------- | ----------------------------------------------------------------------- |
| Extract  | The records of each source file        | The file changed                                                        |
| Render   | The HTML of each doc                   | Its markdown or path changed, or a link in it might lead somewhere else |
| API docs | The API docs of each group of packages | One of their TypeScript files changed                                   |
| Write    | The content of each output file        | The content is new, or the file on disk changed                         |

These caches compare the modification time and size of a file, and not its content, so that a build in watch mode takes milliseconds.

Adding, removing, or moving a doc renders every doc again, since any link could lead to it. For example, these are three builds of one process:

```text
docs: 6 written, 0 removed, 2 of 2 files read, 2 rendered in 28ms
docs: 3 written, 0 removed, 1 of 2 files read, 1 rendered in 5ms
docs: 4 written, 0 removed, 1 of 3 files read, 3 rendered in 3ms
```

The first build reads two guides. Before the second, one guide changed. Before the third, a guide was added, so only that file is read, but all three are rendered.

In your own script, the caches belong to the compiler that `daffDocsCreateCompiler` returns. To use them, call `build` or `watch` on the same compiler again.

## Open Graph images

The [Open Graph images](/libs/docs-compiler/guides/docs-config.md#opengraph) have a cache of their own, which outlasts the process. `.docs-compiler-og.json` in the `outDir` has the hash of each image, so a build only renders the images whose text, card, fonts, or logo changed. `--force` doesn't render the other images again. To render every image, delete `.docs-compiler-og.json`.
