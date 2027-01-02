---
description: Build a folder of markdown pages, with front matter and navigation order, with the markdown builder of the Daffodil docs compiler.
---

# Markdown builder

`@daffodil/docs-compiler/markdown` builds a folder of markdown pages, such as `docs/guides`.

## Example

Create a source of this builder with `daffDocsMarkdown`:

```ts
import {
  daffDocsMarkdown,
  daffDocsTree,
  defineDocsConfig,
} from '@daffodil/docs-compiler';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  trees: [
    daffDocsTree({
      path: '/docs/guides',
      sources: [daffDocsMarkdown({ source: 'docs/guides' })],
    }),
  ],
});
```

With this source, `docs/guides/intro.md` is the page `/docs/guides/intro`.

## Pages

Each `.md` file in the folder is a page. Its URL is the `path` of its tree, followed by the path of the file without its extension. A `README.md` is the page of its folder, and `src/`, `docs/`, and `guides/` are left out:

| File in `docs/guides` | Page                         |
| --------------------- | ---------------------------- |
| `intro.md`            | `/docs/guides/intro`         |
| `setup/README.md`     | `/docs/guides/setup`         |
| `setup/install.md`    | `/docs/guides/setup/install` |
| `guides/testing.md`   | `/docs/guides/testing`       |
| `README.md`           | `/docs/guides/README`        |

Every file starts with a `# Title` line, which is the title of the page. A file without one fails the build. Only [front matter](#front-matter) can come before the title.

For each page, the builder writes:

- The page as JSON, with its HTML, title, breadcrumbs, and table of contents. Refer to [Pages](/libs/docs-compiler/guides/write-a-builder.md#pages) for all fields.
- A search entry.
- An item in the navigation index of its tree. To order the items, refer to [Navigation order](#navigation-order).

## Front matter

To set the title and the description that search engines show for a page, start its file with front matter, a block of YAML between two `---` lines:

```markdown
---
title: Set up a Magento or Shopify driver in Angular
description: Set up a driver to connect your Angular storefront to Magento or Shopify.
---

# Drivers
```

The builder removes the front matter from the page and writes its fields to the page's `meta`.

| Field         | Description                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------ |
| `title`       | The title of the page for readers who don't know your docs, written to `meta.title`.                   |
| `description` | A summary of the page in plain text, written to `meta.description`. It is at most 160 characters long. |

Use `meta.title` in the `<title>` element of your site and `meta.description` in its `description` meta tag. Search engines show the one as the heading of a result and the other below it.

The `title` of the front matter doesn't replace the `# Title` line. The page's `title`, its breadcrumbs, its navigation item, and its search entry still use the heading, so a page can be "Drivers" in your navigation and have a longer title in search results.

The build fails if the front matter is not valid YAML, has any other field, has a field that is not text, or has a description that is longer than 160 characters.

A page without a `title` in its front matter has no `meta.title`, so use its `title` instead. A page without a description in its front matter gets the text of its first paragraph, shortened to the sentences that fit in 160 characters.

## Navigation order

To order the items of a folder in the navigation index, add an `index.json` file to it. For example, with these files:

```
docs/guides/
├── index.json
├── intro.md
├── testing.md
└── setup/
    ├── index.json
    ├── README.md
    ├── configure.md
    └── install.md
```

`docs/guides/index.json` lists the pages by their file name without the extension, and the folders by their name:

```json
["intro", "setup", "testing"]
```

`docs/guides/setup/index.json` does the same for its own folder. The `README.md` of the folder is `""`:

```json
["", "install", "configure"]
```

The navigation index is then in this order:

1. Intro
2. Setup
   1. Overview, which is the `README.md`
   2. Install
   3. Configure
3. Testing

An `index.json` must list every item of its folder, or the build fails. A folder without one keeps the order in which its files are read.

## What you can write

Pages are GitHub flavored markdown, so tables, task lists, and strikethrough work. HTML is kept as written. The `packages` and `angular-components` builders render their markdown the same way.

### Headings

Each heading gets an id, so that you can link to it. `## Getting started` has the id `getting-started`. If a page repeats a heading, the second one ends in `-1`, the third in `-2`, and so on. The headings are also the page's table of contents.

### Links

Link to another doc by its file, from the root of the repo. Don't use a relative path or the URL of the page, since neither resolves:

```markdown
See [how to install it](/docs/guides/setup/install.md#requirements).
```

The link becomes `/docs/guides/setup/install#requirements`. A link to a heading on the same page, like `#usage`, and links to other sites also work. The build reports links that lead nowhere. Refer to [Links](/libs/docs-compiler/README.md#links).

### Images

The URL of an image is kept as written, and the build doesn't copy or check the file. Use a URL that your site serves.

### Symbols

If the config has a source of API docs, the name of a symbol becomes a link to its API page. This works in inline code and in `ts` and `typescript` code blocks:

```markdown
Inject `CartService` to read the cart.
```

### Code blocks

Code is highlighted by the language of its block, with the languages of [highlight.js](https://highlightjs.org/), such as `ts`, `html`, `scss`, `json`, `bash`, and `graphql`. A block in a language that highlight.js doesn't have, such as `mermaid`, is plain code with the class `language-mermaid`, so that a site can draw it. The HTML has the classes of highlight.js, and the site adds the colors.

### Alerts

A blockquote that starts with a marker is an alert. The marker is `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, or `[!CAUTION]`, alone on the first line:

```markdown
> [!NOTE]
> Only set up one driver at a time.
```

It becomes a `div` with the classes `daff-article-alert` and `daff-article-alert--note`, which the site styles.

### Examples

To show a live example, use an `example` element. The compiler leaves the element in the page, and your site renders it:

```html
<example name="button-types"></example>
```

If the config has [`angular-components`](/libs/docs-compiler/guides/builders/angular-components.md) sources, `name` must be one of their examples, or the build fails. To show something else, such as a widget of your site, add the `simple` attribute.

## Options

| Option                                                       | Type     | Default  | Description                   |
| ------------------------------------------------------------ | -------- | -------- | ----------------------------- |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source) | `string` | Required | The folder of markdown files. |

The tree of the source gives it its [`path`](/libs/docs-compiler/guides/docs-config.md#path) and [`title`](/libs/docs-compiler/guides/docs-config.md#title).
