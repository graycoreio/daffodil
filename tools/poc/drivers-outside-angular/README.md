# Drivers outside Angular proof of concept

> [!CAUTION]
> This is a proof of concept. It is not published and nothing depends on it.

This runs Daffodil's Magento product driver in a React page and in a Vue page. The driver code is the code that an Angular storefront uses, unchanged.

## Overview

A driver is an Angular service, so it needs an injector and nothing else from Angular. `createDaffodil` in `src/daffodil.ts` starts an Angular application that has no component and renders nothing, and it returns the drivers that the application's injector builds. React and Vue never see Angular:

- In React, `src/react/use-product.ts` reads the drivers from a context and exposes a `useProduct` hook.
- In Vue, `src/vue/use-product.ts` reads them with `inject` and exposes a `useProduct` composable.

A driver returns an observable, so each of them subscribes to it and unsubscribes when the component no longer wants the product.

The pages load React and Vue from a CDN because the workspace doesn't depend on either of them, so you need a network connection to open the pages.

## Usage

Build the packages that the pages import (`@daffodil/core`, `@daffodil/driver`, and `@daffodil/product`), then serve the pages. The server puts a fake Magento at `/graphql` that answers with one product:

```bash
npx nx run @daffodil/poc-drivers-outside-angular:serve
```

Open `http://localhost:4300/react/` or `http://localhost:4300/vue/`. Each page shows the name, the type, and the price of the product, which the driver translated from Magento's response. To load from a real Magento, add its GraphQL endpoint and a SKU to the URL, such as `?magento=https://magento2.test/graphql&sku=24-MB01`.

To check both pages without opening them, run them in headless Chrome. This needs `CHROME_BIN` to point at a Chrome binary:

```bash
npx nx run @daffodil/poc-drivers-outside-angular:verify
```

## What it costs

The driver brings Angular with it. The bundle of each page is about 1,290 kB minified without React or Vue in it, and the Daffodil packages are 27 kB of that. Print the sizes by package with:

```bash
npx nx run @daffodil/poc-drivers-outside-angular:sizes
```

| Package                          | Minified |
| -------------------------------- | -------- |
| `@angular/compiler`              | 511 kB   |
| `@angular/core`                  | 334 kB   |
| `@apollo/client`                 | 113 kB   |
| `@angular/common`                | 111 kB   |
| `@angular/router`                | 73 kB    |
| `graphql`                        | 41 kB    |
| `rxjs`                           | 27 kB    |
| Daffodil (product, driver, core) | 27 kB    |

`@angular/compiler` is in the bundle because Daffodil's packages are published partially compiled, and something has to finish compiling them. Running Angular's linker in the React or Vue build would do that at build time and drop the compiler from the bundle. This proof of concept doesn't try it.

The rest of Angular stays for as long as the drivers are Angular services that use `apollo-angular`. Removing it means changing the drivers, which is another project.

## What it doesn't cover

Only `DaffProductDriver.get` is exercised. Mutations, the cart, authentication, and the Shopify drivers are untested, and so is the state layer (`@daffodil/product/state`), which is built on NgRx.
