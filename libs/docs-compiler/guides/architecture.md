---
description: Learn how the Daffodil docs compiler turns markdown and TypeScript into JSON docs, with trees, sources, builders, and plugins.
---

# Architecture

This guide explains the parts of the docs compiler and how they fit together. Read it before you change the compiler, or write a builder or a plugin. For every option of a config, refer to the [docs config guide](/libs/docs-compiler/guides/docs-config.md).

## The short version

You describe your docs as a list of trees. A tree is the docs served at one URL path, with one navigation, such as the guides. One or more sources fill it:

<!-- eslint-skip -->
```ts
trees: [
  daffDocsTree({
    path: '/docs/guides',
    sources: [daffDocsMarkdown({ source: 'docs/guides' })],
  }),
],
```

A site writes nothing else. The builder of each source, here the markdown builder, turns the source into two things that the compiler can run:

- A collection, which says which files to read: every `.md` file in `docs/guides`.
- Plugins, which do more work on the docs, such as adding breadcrumbs.

The compiler puts the collections and plugins of all sources together, and runs one build. The build writes one JSON file per page, which the site renders, and one navigation index per tree.

```mermaid
flowchart LR
  trees[Trees] --> sources[Sources]
  sources --> builders[Builders]
  builders --> collections[Collections]
  builders --> plugins[Plugins]
  collections --> build[Build]
  plugins --> build
  build --> json[JSON docs]
  json --> site[Site]
```

| To do this                             | You need                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| Add docs to your site                  | A tree in the [docs config](/libs/docs-compiler/guides/docs-config.md)          |
| Add more docs to a tree's navigation   | Another source in the tree                                                      |
| Add a page to a source                 | A file in its source folder                                                     |
| Support a new kind of source           | A [builder](/libs/docs-compiler/guides/write-a-builder.md)                      |
| Write a file that is not a page        | An [output](/libs/docs-compiler/guides/docs-config.md#outputs) with a builder   |
| Change what happens to docs in a build | A [plugin](/libs/docs-compiler/guides/plugin-hooks.md), which a builder returns |

## Terms

| Term       | What it is                                                                                                     |
| ---------- | -------------------------------------------------------------------------------------------------------------- |
| Tree       | The docs served at one URL path, with one navigation. One or more sources fill it.                             |
| Source     | One builder's part of a tree. It has a builder, a source folder or globs, and the builder's options.           |
| Output     | A source at a path of its own, whose builder writes files that are not pages. It has no navigation.            |
| Builder    | Turns a source into collections and plugins. It runs when the config loads.                                    |
| Collection | A set of source files that are documented the same way.                                                        |
| Plugin     | Does part of the work during a build, such as writing the search index.                                        |
| Record     | One doc while it is in the compiler. It is a plain object.                                                     |
| Contract   | The types of the JSON docs, and the helpers that a site reads them with. Sites and the compiler both use them. |

## Several sources in one tree

A tree can have sources with different builders, which read different kinds of files. Their docs share the tree's path and its navigation. Take a component library, whose docs are its guides, written in markdown, and one page per component, read from its Angular code:

<!-- eslint-skip -->
```ts
daffDocsTree({
  path: '/docs/design',
  pages: [{ id: 'overview', title: 'Overview', path: '/docs/design' }],
  sources: [
    daffDocsMarkdown({ source: 'libs/design/guides' }),
    daffDocsAngularComponents({ source: 'libs/design' }),
  ],
}),
```

The compiler writes one navigation index for the tree, `docs/design/index.json`. It lists the overview page of the site, the guides, and the component pages together. The `index.json` files of the guides order all of them. A reader sees one library, not a part per builder.

Each source still has its own builder, collections, and name. The first source of a tree is named by the tree's path, `/docs/design`, and the later ones get `#2`, `#3`, and so on, such as `/docs/design#2`.

## Builders and plugins

## Builders and plugins

A builder decides what a source needs. A plugin does the work.

|              | Builder                                                        | Plugin                                               |
| ------------ | -------------------------------------------------------------- | ---------------------------------------------------- |
| Runs         | Once per source, when the config loads                         | In every build, including each rebuild in watch mode |
| Works on     | The options of one source                                      | The records of the whole site                        |
| Returns      | Collections, plugins, and navigation                           | Changed records, resolved links, or extra files      |
| Who picks it | You, in the docs config                                        | A builder, or the compiler                           |
| Examples     | `markdown`, `packages`, `typescript-api`, `angular-components` | Breadcrumbs, API docs, routes, search index          |

They are separate so that sources can share work, also when they are in different trees. Refer to [How two builders work together](#how-two-builders-work-together).

> [!NOTE]
> The Angular builders of `@daffodil/docs`, such as `@daffodil/docs:compile`, are a different kind of builder. They are Angular CLI targets that run this compiler.

### How two builders work together

Builders never call each other. They work together through a plugin that they share.

Take a site with a cart package and a library of components that use it:

<!-- eslint-skip -->
```ts
trees: [
  daffDocsTree({ path: '/docs/api', sources: [daffDocsAngularApi({ source: ['libs/*', '!libs/ui'] })] }),
  daffDocsTree({ path: '/docs/design', sources: [daffDocsAngularComponents({ source: 'libs/ui' })] }),
],
```

Both builders need API docs, so both ask for the same plugin by its key:

```ts
const plugin = context.shared('api-docs', () => apiDocs());
```

1. The `angular-api` builder runs first. The key is new, so this creates the plugin. The builder tells the plugin to document `libs/cart`, with a page for each symbol.
2. The `angular-components` builder runs next. It gets the same plugin, and tells it to document `libs/ui`, without pages of its own.
3. Both builders return the plugin. The compiler adds it once.
4. In the build, the plugin reads the packages of both sources. It writes the page `/docs/api/cart/AcmeCart`, and puts the API docs of `AcmeCartButton` in the page `/docs/design/cart-button`.

Because one plugin knows both sources, the API docs of `AcmeCartButton` link to the page of `AcmeCart`. With a plugin for each source, neither would know about the other.

### The order of sources

Builders run in the order of the trees, and of the sources in each tree, and then of the outputs. The order rarely matters, because a builder only says what its source needs. The work starts after every builder has run. So a guide can link to any page or symbol, wherever its tree is in the list.

A `{@link}` in JSDoc can also name a symbol of any source. If no source has the symbol, the link becomes plain text, and the compiler reports it as a dead link.

The order changes two things:

- Symbol names in backticks in the JSDoc of API sources. `AcmeCart` becomes a link if its API source is earlier in the list, but not if it is later. To link to a symbol wherever it is, use `{@link}`.
- The order of the routes file.

The plugin always documents the API sources before the `angular-components` sources. So a component's JSDoc can name a symbol of an API source in backticks, but the JSDoc of that symbol needs `{@link}` to link to a component.

## What happens in a build

Loading the config comes first. The builder of each source runs, and the compiler combines what the builders return into one list of collections and one list of plugins. It also adds the plugins that every site gets, such as the navigation index of each tree, the search index, and the routes file.

Then the compiler builds the docs in three stages:

1. Extract: each source file becomes one or more records.
2. Link: links between docs become URLs, and markdown becomes HTML.
3. Emit: the records become JSON files.

Plugins can step in at each stage. For the details, refer to [Build stages](/libs/docs-compiler/guides/build-stages.md).

## Follow a page through a build

A page starts as a source file and ends as a JSON file:

1. The builder of a source returns a collection that includes the source file, and the plugins that the source needs.
2. The compiler finds the file in the collection and extracts a record from it, with a title, a URL path, and the content. Plugins can change the record.
3. The compiler renders the content to HTML. Links to other source files become the URL paths of their pages. Plugins can resolve links that the compiler can't.
4. The compiler writes the record to a JSON file at its URL path. Plugins can write more files about the page.

For example, with a markdown source that reads `docs/guides`, in a tree with the path `/docs/guides`, the file `docs/guides/intro.md` becomes the page `/docs/guides/intro`. The compiler writes it to `docs/guides/intro.json` in the output folder.

## Follow a symbol through a build

API docs take another way, because one TypeScript file can't be read alone. Its types come from other files.

1. The `angular-api` builder adds its packages to the shared API docs plugin. It returns no collection.
2. When the build sets up, the plugin reads all of the packages with TypeScript. It turns each export into an API doc, with a role such as component or service. The builder of the source decides which roles there are.
3. The plugin adds a record for each API page. It also tells the compiler where each symbol is documented, so `DaffCart` in a guide links to its API page.
4. The plugin writes the JSON file and the search entry of each API page.

The `angular-components` builder uses the same plugin, but its API docs have no pages. The plugin puts them in the pages of their components instead.
