# Angular components builder

`@daffodil/docs-compiler/angular-components` builds an Angular component library, such as `libs/design`: one page per component.

## Example

```ts
sections: [
  {
    builder: '@daffodil/docs-compiler/angular-components',
    source: 'libs/design',
    path: '/docs/design',
    kind: 'COMPONENT',
    groups: [{ title: 'Components', path: 'components', source: '*' }],
  },
],
```

With this section, `libs/design/button/README.md` is the page `/docs/design/components/button`.

## What it does

- A component folder is a folder in the source that has a `README.md` and that a [group](#groups) matches. Its README is a page of type `component`. The first line after the title is the component's description.
- The `README.md` at the base of the source is not read. It is the package's README, for npm. A site that has an overview page for the library renders it itself and lists it with [`appPages`](/libs/docs-compiler/guides/docs-config.md#apppages).
- Each component page embeds the API docs of its component in `api`, grouped by role. Components come first, then directives. The builder reads them from the `src/index.ts` of the library and of each of its top-level folders, such as `libs/design/button/src/index.ts`. A component folder whose symbols aren't exported there has no API docs, and fails the build. A symbol belongs to the nearest component folder above its file. A link to one of these symbols points at the API tab of its component page.
- A page shows an example with `<example name="button-types"></example>` in its markdown, where `name` is the name of the example's folder. The element is written to `contents` as it is, and the page embeds the source of the examples it shows in `examples`. The examples are read from the folder next to the source with `-examples` added to its name, such as `libs/design-examples`. Set [`examples`](#examples) to read them from another folder.
- An `example` element with the `simple` attribute shows the live example without its source. The build does not look for its folder, so it can name a widget of the site.
- The build fails when a page shows an example that has no folder, and when a page uses the old `<daff-docs-example-viewer>` tag.
- The builder writes only these pages. The library's guides are a `markdown` section with the same `path`.

The API docs of every section are read together, so the docs of one section can link to the symbols of another. The API sections run before the `angular-components` sections.

## Navigation order

The builder lists the components by their folder names, and the groups in the order of [`groups`](#groups). To order the groups among the library's guides, add a [`markdown`](/libs/docs-compiler/guides/builders/markdown.md#navigation-order) section with the same `path`:

```ts
sections: [
  { builder: '@daffodil/docs-compiler/markdown', source: 'libs/design/guides', path: '/docs/design' },
  {
    builder: '@daffodil/docs-compiler/angular-components',
    source: 'libs/design',
    path: '/docs/design',
    groups: [
      { title: 'Components', path: 'components', source: '*' },
      { title: 'Behaviors', path: 'behaviors', source: 'src/core/*' },
    ],
  },
],
```

The sections share one navigation index, so `libs/design/guides/index.json` lists the guides, and the groups by their `path`:

```json
["getting-started", "components", "behaviors", "upgrading"]
```

The navigation index is then in this order:

1. Getting started
2. Components
   1. Overview
   2. Button
   3. Card
3. Behaviors
   1. Overview
   2. Sticky
4. Upgrading

The overview of a group is the group's own path, which the site serves.

## Options

| Option                                                       | Type                                                     | Default                                 | Description                                                                                                   |
| ------------------------------------------------------------ | -------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source) | `string`                                                 | Required                                | The folder of the library.                                                                                    |
| [`path`](/libs/docs-compiler/guides/docs-config.md#path)     | `string`                                                 | Required                                | The URL path of the section.                                                                                  |
| [`title`](/libs/docs-compiler/guides/docs-config.md#title)   | `string`                                                 | The last segment of `path`, capitalized | The label of the section's breadcrumb.                                                                        |
| [`groups`](#groups)                                          | `{ title, path, source }[]`                              | No groups                               | The folders of the navigation index that the components are sorted into.                                      |
| [`examples`](#examples)                                      | `string`                                                 | The `source` with `-examples` added     | The folder of the examples that the pages show.                                                               |
| [`roles`](#roles)                                            | `DaffDocsApiRoleRule[]`                                  | None                                    | Roles that are tried before those of Angular.                                                                 |
| `kind`                                                       | `API`, `COMPONENT`, `EXPLANATION`, `GUIDE`, or `PACKAGE` | None                                    | What the pages are. It is written on every page and search entry, so that a site can tell its sections apart. |

### `groups`

The folders of the navigation index that the component folders are sorted into:

```ts
groups: [
  { title: 'Components', path: 'components', source: '*' },
  { title: 'Behaviors', path: 'behaviors', source: 'src/core/*' },
],
```

| Key      | Description                                                                                                                                         |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`  | The title of the group's folder in the navigation index, and the label of its breadcrumb.                                                           |
| `path`   | The folder of the group's pages under the section's path.                                                                                           |
| `source` | A glob of the group's component folders, relative to the section's source. A folder it matches that has no `README.md`, like `scss`, is not a page. |

A folder belongs to the first group that matches it. Its page is at the group's path, followed by the folder without the part of the glob before its first wildcard, so `src/core/sticky` above is `/docs/design/behaviors/sticky` in a section with the path `/docs/design`. Without `groups`, every folder with a `README.md` is a page at its own path in the source, and the navigation index has no group folders.

### `examples`

The folder of the examples that the pages show, relative to `root`. Defaults to the folder next to the source with `-examples` added to its name, so `libs/design` has its examples in `libs/design-examples`:

```ts
examples: 'examples/design',
```

### `roles`

Roles that are tried before [those of Angular](/libs/docs-compiler/guides/builders/angular-api.md#roles). Refer to [Add a role](/libs/docs-compiler/guides/builders/typescript-api.md#add-a-role). A library in the Daffodil ecosystem uses Daffodil's:

```ts
import { daffDocsDaffodilApiRoles } from '@daffodil/docs-compiler/daffodil-api';

roles: daffDocsDaffodilApiRoles,
```
