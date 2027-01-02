---
name: doc-writing-guide
description: Writing guide for Daffodil documentation rendered on daff.io. Covers tone and style, where docs live, how the docs build turns markdown into pages, links, code blocks, design component READMEs, live examples, nav ordering, and JSDoc for API docs. You MUST use this skill any time you create, edit, or review files in `docs/`, `libs/*/guides/`, `tools/*/guides/`, any package or component `README.md` under `libs/` or `tools/`, or JSDoc on exported symbols.
---

# Daffodil documentation writing guide

Daffodil docs are generated from markdown and TypeScript in this repo, then served by the `@daffodil/daffio` app. The docs build, the [docs compiler](../../../libs/docs-compiler/README.md) run with daff.io's config in `apps/daffio/docs.config.ts`, turns markdown into pages and TypeScript into API pages. This skill covers how to write that content and the rules the pipeline enforces.

## I. Writing style

Write the way an engineer who knows this code would explain it to a colleague at the next desk: plainly, well-reasoned and, in full sentences. The reader is in the middle of a task and wants to get back to it.

The rules in this section have reasons. When following a rule makes a sentence worse, the reason wins.

### Decide what the page is before you write

Most unpleasant documentation is unpleasant because of decisions made before writing the first sentence. Before writing any documentation, please answer the following questions:

#### What kind of page it is?

A page does one job:

| Kind        | The reader                                | The page                                                      |
| ----------- | ----------------------------------------- | ------------------------------------------------------------- |
| Tutorial    | Is new and wants a working result         | Walks one path from nothing to something that runs            |
| How-to      | Has a working setup and one task to do    | Gives the steps for that task and nothing else                |
| Reference   | Knows what they are looking for           | Lists options, versions, and behavior, with little prose      |
| Explanation | Wants to understand why it works this way | Discusses design and trade-offs in paragraphs, with few steps |

Don't mix them. If a tutorial needs a deployment section, an upgrade procedure, or a troubleshooting table, each of those is another page, and the tutorial links to it at the point where the reader would want it.

#### Who is the reader?

Write one sentence that names the reader, and keep it in mind: "An Angular developer who has never run Magento." Explain what that reader doesn't know and skip what they do. A page written for every possible reader explains everything, and nobody enjoys reading it.

#### Which path does the page take?

Pick one setup and one set of choices, and write the page for them. Mention an alternative once, in a sentence with a link, at the point where that reader would leave. If a page has more than three or four sentences that start with "If you", it is describing a decision tree, so choose a path or split the page.

#### Where does the page end?

The intro says what the reader will have when they finish and what they need to start. After that, leave things out: an edge case that most readers won't meet belongs in a reference or troubleshooting page. A page is finished when removing anything else would make the reader fail.

### Voice

The docs are written in one person's voice. The quoted passages in this section are that person's own writing, copied exactly, so read them for how they sound and not for their facts.

From a guide, before and after a code sample:

> Assuming that you're already using the `DaffCartStateModule` and have previously selected a [driver](../../drivers.md) for `@daffodil/cart`, you can simply add the guard to your route's `canActivate` and the guard will handle the rest.

> Upon adding the code, load up the route and take a look at the Network Requests in your browser. You should see at least one request to your ecommerce systems's cart endpoint that attempts resolution.

From the same guide, around two code samples:

> For example, Angular provides no guarantee that either of these guards runs before the other.

> If you need the guarantee, you can nest the guards.

What this voice does:

- It opens on the subject and names the symbol that does the work. There is no warm-up.
- It states a prerequisite inside the sentence ("Assuming that you're already using"), not in a separate block.
- It gives the reason with the connective written out: "as such", "as a result", "so that", "therefore", "this leads to".
- It starts a sentence with a signpost word and a comma when the reader needs to know what the sentence is for: "Currently,", "At the moment,", "Specifically,", "For example,", "Unfortunately,".
- It shows a concrete case before the general point, and tells the reader how to check that the step worked.
- It states a limit or a breakage as a fact, where the reader meets it, with bold on the few words that matter: "**for guest users only**". Who is affected comes first, so that everyone else can stop reading. All caps for emphasis is rare.
- It puts an aside in parentheses, a few words long, about one to a paragraph: "(a bad habit)".
- It admits what isn't supported or isn't known yet, inside the explanation: "we haven't modeled exactly how we'd want this to work generically".
- It uses contractions and plain working words, including "simply", "leverage", "the following", "e.g." and "upon". An idiom or a joke is allowed, rarely and with care.

What this voice doesn't do. The quoted lines are from writing the author dislikes:

- Phrasing that nobody would say out loud to a colleague: "pinned by commit, so fixes arrive with a version bump.", or "Honest trade-off:" as a lead-in.
- An opening that rates the subject and tells the reader nothing: "this fixes a serious one."
- A trailing list of what wasn't done or wasn't changed: "Not run: PHPStan and the mutation tests."
- A sentence that tells the reader what they already know, or a short sentence of its own for a detail that belongs in the list or the table next to it.
- A critical point mentioned in passing or at the end of a section.
- A closing paragraph, or a closing question to the reader. The page ends when the content does.
- Comma splices, em dashes, and sentences that carry two or three parentheticals.

The rest of the voice:

- Sound like someone who has done this. Say what you recommend and why, and state a trade-off in plain terms.
- Be direct and friendly, and professional rather than casual.
- Address the reader as "you": "You configure the driver in app.config.ts", not "The developer configures the driver in app.config.ts".
- Use the present tense: "The command prints your Magento version", not "The command will print your Magento version".
- Use the active voice: "The driver sends the request", not "The request is sent".
- Don't document unreleased features or make claims the code doesn't back up.

### Sentences and paragraphs

Keep an idea and its reason together. A cause and its effect, a step and its purpose, and a rule and its exception are each one thought. Join them with "because", "so", "but", or "which". When they are split into separate sentences, the reader has to put them back together.

In the author's words, from a pull request:

> Previously, we leveraged a plugin around the relevant native Magento 2 Controller (webapi_rest/graphql) and as a result, we incurred significant overhead from Magento code when computing CORS headers.

Finish the thought. When a sentence tells the reader that something is handled for them, or that they don't need something, say what is handled and what they can do as a result. A clipped clause leaves the reader to work out the benefit, and the benefit is the reason they are reading the page.

A draft said:

> The package asks for you.

The author changed it to:

> This package handles asking the platform what to do for these external routes for you.

Vary the length of sentences. Most sentences are short or medium, but a run of sentences with the same length and shape reads as a list of facts and can be monotonous. Reread the paragraph for its rhythm. If every sentence lands on the same beat, join two of them or reorder them.

In the author's words, from an issue. A long sentence carries the reasoning and a shorter one lands the verdict:

> Looking at this, I have no idea where `util` comes from, no appreciation for whether or not it's imported from my project or a dependency and no way of knowing how to find the file. If I go check `includePaths` I'm then stuck sifting through how ever many paths are listed there. I feel that it is less than stellar and thus needs to be re-considered.

Use plain words. Many readers are not native English speakers. Prefer common words, keep idioms rare, avoid cultural references, and keep each clause simple. A sentence with two clauses and an explicit "because" is easier for these readers than two fragments whose connection they have to guess. Past about 30 words, split the sentence.

Use one name for each thing, and then use pronouns. Don't call the same thing a _driver_ in one paragraph and an _adapter_ in the next. Daffodil's terms are _driver_, _facade_, _state_, _in-memory driver_, _testing driver_, _factory_, and _platform_ (for Magento, Shopify, and so on). This rule is about names. It doesn't mean repeating the noun in every clause: after you name a thing, "it" is correct whenever the reader can't mistake what it refers to.

Say each thing once. State a fact where the reader first needs it. If a later section depends on it, link back to it. Don't repeat the sentence or the note.

Explain in paragraphs. Bullets are for items that are parallel and separate, such as prerequisites or the headers a proxy must forward. Reasoning goes in a paragraph, where one sentence can lead to the next. Don't follow a paragraph with bullets that restate it.

Avoid stock frames. Three of them take over a page quickly:

- "The following example…" before every code block. Say what the code does for the reader instead: "Point the driver at the devcontainer and pin the `default` store view:".
- "Replace X with your Y" after every code block. State the placeholders once, near the top of the page: "The examples use `my-project` and `www.example.com`. Use your own project name and domain."
- "See X for Y." as the last sentence of every section. Link a term where the sentence already mentions it, and keep a closing link for the one page the reader needs next.

Conditions and terms. When a sentence has a condition, put it first: "If you use Magento, set up fragment introspection." Define a term on first use, including acronyms: "Google Tag Manager (GTM)".

### Formatting

- Headings: sentence case, so capitalize only the first word and proper nouns: "Fragment introspection", not "Fragment Introspection". A heading needs a body. A section that is one sentence and a link belongs in a neighboring paragraph.
- Lists: numbered for sequential steps, bullets for unordered items, tables for attribute, option, or term pairs.
- Alerts: at most two on a page. An alert is for something the reader will get wrong if they skim. A condition ("if you already have a store, skip this step") or an aside is a sentence in the text, not an alert. See [notes and callouts](#notes-and-callouts) for the syntax.
- Code font for code-related text: package names (`@daffodil/cart`), symbols, file names, commands, attributes, and selectors.
- Bold for UI labels the reader will see, and for the few words of a limit or a warning that the reader must not miss. Don't start bullets with a bold phrase.
- Spelling and punctuation: American English, with the Oxford comma.
- Dates: "September 4, 2024", never "9/4/2024".
- Link text names the destination. Never "click here" or "this link".

### Code samples

- Code must compile against the current public API. Import from public entry points (`@daffodil/cart/state`, never deep `src/` paths).
- Prefer current Angular idioms: standalone components, `inject()`, and `provide*` functions. Only show `NgModule` setup when the package has no standalone API, or in a deprecation notice.
- Show imports for every Daffodil symbol in a TypeScript sample.
- Comments explain _why_, not _what_.
- Indent with 2 spaces, never tabs.
- ESLint lints `ts` and `typescript` blocks with the style rules of the TypeScript source.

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

The `# Title` is what the navigation, the breadcrumbs, and search show, so it stays short. To give a guide a longer title in search results and link previews, add a `title` to its [front matter](#descriptions):

```markdown
---
title: Magento driver for Angular storefronts
description: Connect your Angular storefront to Magento, Adobe Commerce, or Mage-OS with the Magento driver.
---

# Magento
```

- Write it for someone who doesn't know Daffodil. Name Angular and the platform where they apply.
- daff.io adds " | Daffodil" after it, so keep it to about 50 characters.
- A package guide with a `title` in its front matter doesn't get its package's name added, so name the package in the title if it matters.
- Like a description, don't add one to a package or component `README.md`.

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
- Keep it to 160 characters or fewer. The build fails for a longer description, and for any field in the front matter other than `title` and `description`.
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

Put `<!-- eslint-skip -->` above a `ts` block that ESLint cannot parse, such as a single property or a class member.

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

Use at most two alerts on a page. If every section has one, none of them stand out. A condition or an aside is a sentence in the text, not an alert.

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

### Read the page as its reader

Do this before the mechanical checks. A page can pass every check below and still be tiring to read.

1. Reread the whole page from the top as the reader you named before you wrote it. Cut every sentence that reader could do without.
2. Check that the page still does one job. If it grew a second one while you wrote, move that part to its own page.
3. Look for a fact, note, or instruction that appears twice. Keep the first and link to it from the second.
4. Count the patterns that pile up without being noticed: sentences that start with "If you", alerts, "The following example", "Replace … with", and sections that end with "See …". More than three or four of any one of them means the page needs another pass.
5. Reread two paragraphs for rhythm. If the sentences all have the same length and shape, join the ones that share a cause and an effect.
6. Check each heading for a body of more than one sentence.

### Run the checks

- The docs build (`npx nx run @daffodil/daffio:docs`) catches missing titles and incomplete `index.json` files, fails when a page shows an example that has no folder, and warns about links that don't resolve to a doc. It is a build, so ask the user before running it.
- While you write, `npx nx run @daffodil/daffio:docs:watch` rebuilds the docs when a markdown, example, or TypeScript file changes. It prints the same errors and warnings as the build.
- Check that every repo-relative link points at a file that exists.
- Check that every `<example name="...">` name is registered in the matching `provider.ts`. The build checks that it has an example folder.
- Reread headings for sentence case and new pages for an `index.json` entry.
- Run `npx prettier --write <file>` on each markdown file you changed. It does not format code blocks.
- Run `npx nx run <project>:lint --fix` for the project of each markdown file you changed. `docs/` belongs to `@daffodil/daffio`.
