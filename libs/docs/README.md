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

The package has Angular builders that run [`@daffodil/docs-compiler`](/libs/docs-compiler/README.md) from a docs config.

| Builder                      | What it does                                                                                       |
| ---------------------------- | -------------------------------------------------------------------------------------------------- |
| `@daffodil/docs:compile`     | Compiles the docs once, or in watch mode.                                                          |
| `@daffodil/docs:application` | Compiles the docs, then builds the app with `@angular/build:application`, with the docs as assets. |
| `@daffodil/docs:dev-server`  | Compiles the docs, watches their sources, and runs the Angular dev server, all in one process.     |

To set them up, and for their options, read the [Angular builders guide](/libs/docs/guides/builders.md).
