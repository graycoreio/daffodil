---
name: doc-writing-guide
description: Writing guide for Daffodil documentation rendered on daff.io. Covers tone and style, where docs live, how the docs build turns markdown into pages, links, code blocks, design component READMEs, live examples, nav ordering, and JSDoc for API docs. You MUST use this skill any time you create, edit, or review files in `docs/`, `libs/*/guides/`, `tools/*/guides/`, any package or component `README.md` under `libs/` or `tools/`, or JSDoc on exported symbols.
---

# Daffodil documentation writing guide

Daffodil docs are generated from markdown and TypeScript in this repo, then served by the `@daffodil/daffio` app. The docs build, the [docs compiler](../../../libs/docs-compiler/README.md) run with daff.io's config in `apps/daffio/docs.config.ts`, turns markdown into pages and TypeScript into API pages. This skill covers how to write that content and the rules the pipeline enforces.

## I. Writing style

### Tone and content

- **Be direct and friendly.** Professional, not casual. Skip filler ("simply", "just", "easy").
- **Write for a global audience.** Many readers are not native English speakers. Prefer common words and short sentences.
- **Lead with the reader's task.** Explain what they need to do and why before how the internals work.
- **Don't pre-announce.** Don't document unreleased features or make claims the code doesn't back up.
- **Use descriptive link text.** Link text names the destination. Never "click here" or "this link".

### Language and grammar

- **Second person.** Address the reader as "you".
- **Active voice.** "The driver sends the request", not "The request is sent".
- **American English** spelling and punctuation.
- **Conditions first.** "If you use Magento, set up fragment introspection."
- **Define terms on first use**, including acronyms (for example, "Google Tag Manager (GTM)").
- **One term per concept.** Daffodil terms to use consistently: _driver_, _facade_, _state_, _in-memory driver_, _testing driver_, _factory_, _platform_ (for Magento, Shopify, etc.).
- **One idea per sentence.**

### Formatting

- **Sentence case headings.** Capitalize only the first word and proper nouns: "Fragment introspection", not "Fragment Introspection".
- **Lists:** numbered for sequential steps, bullets for unordered items, tables for attribute/option/term pairs.
- **Oxford comma.**
- **Code font** for code-related text: package names (`@daffodil/cart`), symbols, file names, commands, attributes, and selectors.
- **Bold** only for UI labels the reader will see.
- **Dates:** "September 4, 2024", never "9/4/2024".

### Code samples

- Code must compile against the current public API. Import from public entry points (`@daffodil/cart/state`, never deep `src/` paths).
- Prefer current Angular idioms: standalone components, `inject()`, and `provide*` functions. Only show `NgModule` setup when the package has no standalone API, or in a deprecation notice.
- Show imports for every Daffodil symbol in a TypeScript sample.
- Comments explain _why_, not _what_.
- Indent with 2 spaces, never tabs.
- `ts` and `typescript` blocks follow the ESLint style rules of the TypeScript source, such as single quotes, semicolons, trailing commas, and import order. The lint of the package checks them (see section VI).

## II. Where docs live and how they render

| Source                                            | Rendered as                                                    |
| ------------------------------------------------- | -------------------------------------------------------------- |
| `docs/guides/**/*.md`                             | Top-level guides at `/docs/guides/...`                         |
| `docs/explanations/**/*.md`                       | Explanations (architecture, concepts). **Not** published.      |
| `libs/<pkg>/README.md`                            | Package landing page at `/docs/packages/<pkg>`                 |
| `libs/<pkg>/guides/**/*.md`                       | Package guides at `/docs/packages/<pkg>/...`                   |
| `libs/design/<component>/README.md`               | Design component page at `/docs/design/components/<component>` |
| `libs/design/guides/**/*.md`                      | Design guides at `/docs/design/...`                            |
| `libs/storefront/...`                             | Same structure as design, under `/docs/storefront/...`         |
| JSDoc on exported symbols in `libs/<pkg>/**/src`  | API reference at `/docs/api/...`                               |
| JSDoc on exported symbols in `libs/design/**/src` | **API** tab of the component page                              |
| `docs/internal/**`                                | Contributor docs. **Not** published.                           |

Packages marked `"private": true` in their `package.json` are excluded from the generated docs.

### Titles

Every published markdown file **must** start with a single `# Title` line. Only [front matter](#descriptions) can come before it. The docs compiler reads the title from the first `#` heading and the build fails without one.

- Package READMEs use the package name: `# @daffodil/cart`.
- Design component READMEs use the component name: `# Button`.
- Guides use a short task or topic name: `# Drivers`, `# Fragment introspection`.
- Keep the intro under the title to one paragraph. Put any more context under `## Overview`.

### Descriptions

The description of a page is what search engines show below its title. To write one, start the file with front matter, before the title:

```markdown
---
description: Set up a driver to connect your Angular storefront to Magento or Shopify.
---

# Drivers
```

- Say what the page covers and who it is for, in one or two sentences of plain text. No markdown.
- Write for someone who doesn't know Daffodil. Name Angular and the platform where they apply.
- Keep it to 160 characters or fewer. The build fails for a longer description, and for any other field in the front matter.
- A page without front matter gets its first paragraph as its description, cut to 160 characters. An API page gets the first paragraph of its symbol's JSDoc.
- Don't add front matter to a package or component `README.md`. GitHub shows it as a table above the title. A package's overview page uses the `description` of its `package.json` instead, and a component page uses the summary line under its title.

### Headings

- Use `##` and `###` for structure. Don't skip levels.
- Heading text becomes the anchor id (via `markdown-toc`'s `slugify`) and appears in the page's table of contents. Keep headings short and stable, since other docs link to them.

### Navigation order (`index.json`)

Some guide directories contain an `index.json` that orders their nav entries, for example `docs/guides/index.json`:

```json
["introduction", "getting-started", "essentials"]
```

Entries are file names without `.md` or subdirectory names. **When a directory has an `index.json`, every page and subdirectory in it must be listed**, or the docs build throws `Sort data does not contain a reference to <id>`. When you add, rename, or remove a page in such a directory, update its `index.json`.

### Links

Link to other docs by their **repo-root-relative file path**. The docs compiler rewrites these to site URLs, so links stay valid when routes change.

```markdown
Refer to the [fragment introspection guide](/libs/driver/guides/fragment-introspection.md).
See the [configuration guide](/libs/analytics/guides/configuration.md#configuring-analyzeableactions).
```

- Always start with `/` and include the `.md` extension.
- Anchors use the slugified heading text.
- Don't hardcode `daff.io` URLs or `/docs/...` routes for internal pages.
- External links are fine as full URLs.

### Images

Put the images of a guide in `docs/guides` next to the guide, in a folder with the guide's name, and show one by the **repo-root-relative path** of its file:

```markdown
![The Create menu in DigitalOcean, with App Platform under Core Cloud](/docs/guides/deployment/hosting/digitalocean/create-menu.webp)
```

- The docs compiler rewrites the path to the URL that daff.io serves the image at, and adds its width and height. The build lists a path with no file as a dead link.
- Images must be WebP. The build fails for any other format.
- Crop a screenshot to what the step is about, and keep account names and other private details out of it.
- Write alt text that says what the image shows. Don't start it with "Screenshot of".
- Don't use raw `<img>` tags or `/assets/...` site paths.
- Only guides in `docs/guides` can show images this way. A package guide or README needs its folder added to `imageBases` in `apps/daffio/docs.config.ts` and to the `assets` of daffio's `build-app` target first.

### Symbol auto-linking

Any word inside inline code or a `ts`/`typescript` code block that matches an exported Daffodil symbol is automatically linked to its API page. Design and storefront symbols link to the API tab of their component page. A symbol whose package has no component page isn't linked. Write the exact symbol name in backticks, `DaffCartFacade`, and don't add a manual link to the API page. `{@link}` does **not** work in markdown files, only in JSDoc.

### Code blocks

Code is highlighted with highlight.js, which knows most languages, such as `json`, `yaml`, and `diff`. A fence it doesn't know renders as plain text. Use these fences:

| Use                        | Fence                                                               |
| -------------------------- | ------------------------------------------------------------------- |
| TypeScript                 | `ts` (preferred; `typescript` also works). Symbols are auto-linked. |
| Angular templates and HTML | `html`                                                              |
| Styles                     | `scss`                                                              |
| Terminal commands          | `bash`                                                              |
| Dockerfiles                | `dockerfile`                                                        |
| GraphQL                    | `graphql` or `gql`                                                  |
| Diagrams                   | `mermaid`. Rendered as a diagram in the theme's colors.             |

Use `bash` for commands, not `shell` or `sh`, so that commands look the same everywhere. Only `ts` and `typescript` blocks link symbols.

Show install commands for both npm and yarn, matching existing package READMEs:

````markdown
Install with npm:

```bash
npm install @daffodil/cart --save
```

Install with yarn:

```bash
yarn add @daffodil/cart
```
````

There is no code block metadata (no titles, line highlighting, or file includes). Put the file name in the sentence before the block if it matters.

ESLint parses every `ts` and `typescript` block as a file. Write a block as whole statements where you can. If a block is only a part of a statement, such as a single property, a class member, or code with a `...` placeholder, ESLint cannot parse it. Put `<!-- eslint-skip -->` on the line above its fence:

````markdown
<!-- eslint-skip -->
```ts
outDir: 'dist/docs-assets',
```
````

### Notes and callouts

Use a [GitHub alert](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts): a blockquote whose first line is only the alert marker. The docs compiler renders it as a styled alert, and GitHub renders it the same way in the repo.

```markdown
> [!NOTE]
> Only set up one `@daffodil/cart` driver in the root component at a time.

> [!IMPORTANT]
> Fragment introspection is required for the Magento driver.
```

| Marker         | Use for                                                 |
| -------------- | ------------------------------------------------------- |
| `[!NOTE]`      | Information the reader should know, even when skimming. |
| `[!TIP]`       | Advice that makes a task easier.                        |
| `[!IMPORTANT]` | Information the reader needs to succeed.                |
| `[!WARNING]`   | Something that needs attention now to avoid a problem.  |
| `[!CAUTION]`   | Risks or negative outcomes of an action.                |

- The marker must be alone on the first line. `> [!NOTE] Text` renders as a regular blockquote.
- No other markers exist, and bold labels like `> **Note:**` are not alerts. Pick the closest of the five.
- For a deprecation, use `[!WARNING]` and say what to use instead:

  ```markdown
  > [!WARNING]
  > `DaffButtonModule` is deprecated. Use the standalone component imports instead.
  ```

Use alerts sparingly. If every section has one, none of them stand out.

### Raw HTML

Markdown is parsed with `marked`, so raw HTML passes through. The only custom element supported in docs is the design example viewer (see below). Don't add other Angular components to markdown; they won't render.

Leave `<!-- TODO: ... -->` comments for missing links instead of linking to a non-existent page.

## III. Package docs

### Package README (`libs/<pkg>/README.md`)

The landing page for a package. Structure:

1. `# @daffodil/<pkg>`
2. One or two sentences on what the package does and who it's for.
3. `## Overview` (optional) for more context.
4. `## Installation` with npm and yarn commands.
5. `## Getting started`, `## Features`, or `## Drivers` linking out to the package's guides.

Keep the README short. Put detailed how-tos in `libs/<pkg>/guides/`.

### Package guides (`libs/<pkg>/guides/`)

Common guide names across packages, reuse them when they fit: `usage.md`, `state.md`, `drivers.md`, `testing.md`, `extensions.md`, `configuration.md`. Driver-specific guides go in `guides/drivers/<driver>.md`.

A `drivers.md` guide has one `##` section per driver (in-memory, Magento, Shopify, ...), each with numbered setup steps followed by a code sample.

## IV. Design component docs

Component READMEs in `libs/design/<component>/README.md` follow a fixed structure. Use these `##` sections, in this order, and leave out the ones that don't apply:

1. `# <Component>`
2. **A single-line summary directly under the title.** The docs compiler extracts this line as the component's description for the nav and overview cards, and removes it from the page body. It must be one line with no blank line between it and the title.
3. `## Overview`: what the component is and its variants. Usually ends with a live example.
4. `## Best practices`: when to use it and when not to.
5. `## Usage`: which constant or component to import, with a `ts` sample importing from `@daffodil/design/<component>`.
6. `## Anatomy`: an `html` sample of the full structure, followed by a bullet per part.
7. `## Features`: one `###` per feature (colors, sizes, disabled, and so on), each with a short explanation and a live example.
8. `## Accessibility`: `### Built-in behavior` (what the component handles) and `### Developer responsibilities` (what the consumer must do, such as labels or alt text).

### Live examples

Embed a running example with:

```html
<example name="button-types"></example>
```

The `name` value is the name of the example's folder, `libs/design-examples/<component>/src/<example-id>`, and the id it is registered with in `libs/design-examples/<component>/src/provider.ts`. Storefront examples live in `libs/storefront-examples` the same way. To add a new example:

1. Create `libs/design-examples/<component>/src/<example-id>/<example-id>.component.{ts,html,scss}`. Use selector `<example-id>-example`, class `<PascalName>ExampleComponent`, `OnPush`, and standalone imports.
2. Export the component from `libs/design-examples/<component>/src/public_api.ts`.
3. Add `{ id: '<example-id>', component: () => import(...) }` to the `provideDaffDocsExampleContent` call in `provider.ts`.
4. Reference it from the README with the `example` element.

The docs build embeds the source of each example in the page that shows it, and fails when a page shows an example that has no folder. It can't see `provider.ts`, so confirm the id is registered there yourself. An `example` element with the `simple` attribute only shows the live example without its source, so the build doesn't check its name. Use it for widgets of the site that have no example folder, such as `<example name="mappia" simple></example>`. The old `<daff-docs-example-viewer example="...">` tag is not read any more, and the build fails when a page uses it.

## V. API docs (JSDoc)

API reference pages come from JSDoc on exported symbols. Every exported symbol should have one.

- **Always use multiline `/** */` blocks**, even for a one-sentence description.
- The first sentence is the summary. Say what the symbol is or does, not that it "is a class".
- Reference other symbols with `{@link DaffSymbolName}`.
- Hide public-but-internal symbols or members with `@docs-private`.
- Use `@inheritdoc` on implementations to pull member docs from the interface they implement.
- Mark deprecations with `@deprecated` plus what to use instead and when it will be removed.
- Use `@see <url>` for external references.
- Add `@example` with a caption on the same line, followed by a fenced `ts` block. Captions become headings in the page's table of contents.

````ts
/**
 * Pushes entries onto `window.dataLayer` for Google Tag Manager.
 * GTM itself is not loaded by this service.
 *
 * Usually used through {@link provideDaffDataLayerTracker}.
 *
 * @see https://developers.google.com/tag-platform/tag-manager/datalayer
 *
 * @example Pushing a virtual page view
 * ```ts
 * export class MyComponent {
 *   private dataLayer = inject(DaffAnalyticsDataLayer);
 *
 *   trackPageView() {
 *     this.dataLayer.push({ event: 'virtualPageView' });
 *   }
 * }
 * ```
 */
````

Only files under a package's `src/` (and its secondary entry points' `src/`) are read for API docs. A symbol that isn't exported from a public entry point has no API page.

## VI. Checking your work

- The docs build (`npx nx run @daffodil/daffio:docs`) catches missing titles and incomplete `index.json` files, fails when a page shows an example that has no folder, and warns about links that don't resolve to a doc. It is a build, so ask the user before running it.
- While you write, `npx nx run @daffodil/daffio:docs:watch` rebuilds the docs when a markdown, example, or TypeScript file changes. It prints the same errors and warnings as the build.
- Check that every repo-relative link points at a file that exists.
- Check that every `<example name="...">` name is registered in the matching `provider.ts`. The build checks that it has an example folder.
- Reread headings for sentence case and new pages for an `index.json` entry.
- Run `npx prettier --write <file>` on each markdown file you changed. Prettier formats the markdown, such as tables and lists. It does not format the code blocks.
- Run the lint of the project that owns each markdown file you changed: `npx nx run <project>:lint`, such as `npx nx run @daffodil/cart:lint`. ESLint checks the `ts` and `typescript` blocks. `npx nx run <project>:lint --fix` fixes most style errors. The files in `docs/` belong to the lint of `@daffodil/daffio`.
