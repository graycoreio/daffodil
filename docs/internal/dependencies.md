# Lib dependencies

This page explains how a lib's `package.json` declares the packages that the lib imports.

## Overview

Every published lib lists each package that its code imports in `peerDependencies`, and nothing else. Libs don't use `optionalDependencies` or `@daffodil/*` entries in `devDependencies`, and only use `dependencies` for `tslib`. Versions are `0.0.0-PLACEHOLDER`, as the [versioning doc](/docs/internal/versioning.md) describes.

A peer is either required or optional. Optional peers are listed in `peerDependenciesMeta`:

```json
"peerDependenciesMeta": {
  "apollo-angular": {
    "optional": true
  }
}
```

## Why peers

- npm (7 and later) and pnpm (8 and later) install required peers with the lib, so apps get them without listing them.
- npm keeps a single copy of a peer and stops with `ERESOLVE` on a version conflict, instead of nesting a second copy. Angular, NgRx, and apollo break when two copies' injection tokens don't match.
- No package manager installs optional peers. npm and pnpm still check an optional peer's version range when the app has it.
- Yarn installs no peers, so Yarn users add required peers themselves.

## Required or optional

Whether a peer is optional depends on which entry points import it. These entry points are optional features, so the packages that only they import are optional peers:

| Entry point                                       | Why it's optional                     |
| ------------------------------------------------- | ------------------------------------- |
| `state`, `routing`                                | Apps can use Daffodil without NgRx.   |
| `driver/<platform>`                               | An app uses one driver per lib.       |
| Every secondary entry point of `@daffodil/driver` | Same as `driver/<platform>`.          |
| Any `testing` entry point                         | Only tests import it.                 |
| `@daffodil/core/graphql`                          | Not every app uses apollo or GraphQL. |
| `@daffodil/content/editor`                        | Only the visual editor needs Monaco.  |
| `@daffodil/storefront/carousel`                   | Only the carousel needs Swiper.       |
| `@daffodil/design/article/mermaid`                | Only Mermaid diagrams need Mermaid.   |

A peer is required when any other entry point imports it, including the main entry point, the `driver` entry point that holds a lib's driver interface, and design and storefront components. A peer is optional when only the entry points in the table import it.

These rules override that:

- `@angular/core`, `@angular/common`, and `rxjs` are always required.
- Every `@daffodil/*` peer is always required, except `@daffodil/driver`.
- `@daffodil/driver` is optional unless the lib's main entry point imports it.

`@daffodil/ssr/express` isn't in the table, so `express` is a required peer of `@daffodil/ssr`. Apps install `@daffodil/ssr` to serve with Express.

## Adding an entry point

When you add an entry point that imports a new package, decide whether most apps that use the lib need it.

- If they do, add the package as a required peer.
- If they don't, add the entry point to the table above and add the package to `peerDependenciesMeta`.

An app that imports an optional entry point has to install that entry point's optional peers itself, so the entry point's docs must say which packages to install.

## Packages that aren't imported from TypeScript

Some packages are needed even though no TypeScript file imports them:

- `tslib` is in the `dependencies` of `@daffodil/router-store`, because the ng-packagr output imports it.
- `modern-normalize` is a required peer of `@daffodil/design`, because its SCSS imports it.
