---
description: Learn the extract, link, and emit stages of a Daffodil docs compiler build, the plugin hooks that run in each, and why a stage can fail.
---

# Build stages

A build turns source files into JSON docs in three stages: extract, link, and emit. This guide explains what each stage does, which plugin hooks run in it, and what can make it fail. For the terms, refer to the [architecture guide](/libs/docs-compiler/guides/architecture.md).

```mermaid
flowchart LR
  load[Load the config] --> setup[Set up plugins]
  setup --> extract[Extract]
  extract --> link[Link]
  link --> emit[Emit]
```

| Stage   | Input               | Output                               | Plugin hooks, in order              |
| ------- | ------------------- | ------------------------------------ | ----------------------------------- |
| Extract | Source files        | Records                              | `extractors`, `transform`, `derive` |
| Link    | Every record        | Records with HTML and resolved links | `resolve`, `link`                   |
| Emit    | Every linked record | Files in the output folder           | `emit`                              |

Each stage finishes before the next one starts. Within a hook, plugins run in the order of the config.

## Before the stages

### Load the config

The compiler loads the config file once, before the first build. The builder of each source runs here, and returns the collections and plugins of its source. A later build in watch mode doesn't run the builders again.

### Set up plugins

Each plugin's `setup` hook runs at the start of every build, one at a time. A plugin loads what its other hooks need here. It is the only hook that can be async.

## Extract

This stage reads the source files and turns them into records. A record describes one doc, and still has its content as markdown.

1. The compiler lists the files of each collection.
2. For each file, the first extractor that accepts it returns its records. The extractors of plugins are tried before the built-in markdown extractor.
3. Each record goes through the `transform` of its collection, and then the `transform` hooks of the plugins. Any of them can drop the record.
4. The `derive` hooks return more records, made from the ones so far. The new records go through the same transforms.

If a file didn't change since the last build, the compiler reuses its records and skips steps 2 and 3 for it. So a `transform` can only depend on the record that it gets. The `derive` hooks run in every build.

The build fails in this stage if no extractor accepts a file, or if a markdown file has no title.

## Link

This stage connects the records. It needs all of them, because any doc can link to any other.

1. The compiler lists every record by the link targets that lead to it, such as its source file.
2. It renders the markdown of each record to HTML. A link to a source file becomes the URL path of its page. If no record matches a link, or if inline code could name a symbol, the `resolve` functions of the plugins are asked.
3. The `link` hooks change the linked records. A hook sees every record, and what the hooks before it changed.
4. The compiler reports the dead links, as the `deadLinks` option says.

If a record's markdown and path didn't change, and every link would still resolve the same way, the compiler reuses its HTML. When you add, remove, or move a doc, links can resolve differently, so every doc is rendered again.

The build fails in this stage if:

- Two records have the same link target or the same output file.
- A page's output file isn't the one that a site would read for its path.
- There is a dead link, and `deadLinks` is `error`.

## Emit

This stage turns the records into files.

1. Each record that has an output path becomes a JSON file. The collection's `fields` add to it, or its `serialize` replaces it.
2. The `emit` hooks return more files, made from the linked records.
3. The compiler writes the files whose content differs from what is on disk.
4. It removes the files that the last build wrote and this one didn't. It leaves files that it never wrote alone.

The build fails in this stage if two files have the same path.

Nothing is written before step 3, so a build that fails in an earlier step leaves the last docs in place.

## After the stages

The `build` command renders the [Open Graph images](/libs/docs-compiler/guides/docs-config.md#opengraph), if the config has `openGraph`. They are made from the JSON files, and aren't part of the build.

To choose a hook for a plugin, refer to [Plugin hooks](/libs/docs-compiler/guides/plugin-hooks.md).
