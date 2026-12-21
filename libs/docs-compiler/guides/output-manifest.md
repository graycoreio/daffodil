---
description: Learn how the Daffodil docs compiler uses its output manifest to delete the pages of docs that you removed or renamed.
---

# The output manifest

`.docs-compiler.json` is a file that the compiler writes to your [`outDir`](/libs/docs-compiler/guides/docs-config.md#outdir). It lists every file that the last build produced. The compiler uses it to delete the pages of docs that you removed or renamed.

## Sample

A site has one tree, with the pages `guides/intro.md` and `guides/setup.md`. After a build, `.docs-compiler.json` is:

<!-- prettier-ignore -->
```json
{
  "files": [
    "docs/renderableRoutes.txt",
    "guides/index.json",
    "guides/intro.json",
    "guides/search-index/intro.json",
    "guides/search-index/setup.json",
    "guides/setup.json"
  ]
}
```

`files` has the path of each file, relative to the `outDir`, in alphabetical order. It is the only key.

## What to know

- Don't edit the file, and don't commit it. It belongs to the `outDir`, like the docs.
- Don't delete only this file. The compiler then no longer knows which files are its own, so the pages of docs that you remove before the next build stay. To start over, delete the whole `outDir`.
- Give each docs config its own `outDir`. Two configs with the same one share the list, so each build deletes the files of the other.
- The [Open Graph images](/libs/docs-compiler/guides/docs-config.md#opengraph) aren't in the list. The compiler keeps track of them in `.docs-compiler-og.json`.

The `outDir` also has a `.docs-compiler-fingerprint.json`. That file is for [skipping builds](/libs/docs-compiler/guides/caching.md#skipped-builds), not for deleting files.
