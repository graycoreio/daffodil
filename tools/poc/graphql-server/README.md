# GraphQL server proof of concept

> [!CAUTION]
> This is a proof of concept. It is not published and nothing depends on it.

This is a GraphQL server that answers with Daffodil's models. Its resolvers call the same drivers that an Angular storefront calls, so the translation from Magento's types to Daffodil's is the driver code that already exists, unchanged.

## Overview

A driver is an Angular service, so it needs an injector and nothing else from Angular. For each request, `src/injector.mts` creates an Angular application on the server platform that has no component, and the resolvers in `src/schema.mts` get the driver from its injector:

```mermaid
flowchart LR
  client[Client] -->|Daffodil GraphQL| server[This server]
  server -->|DaffProductDriver| driver[Magento driver]
  driver -->|Magento GraphQL| magento[Magento]
```

Each request gets its own application because the injector holds two things that must not be shared between customers: the Apollo cache and the customer token. In a browser, the Magento driver reads the token from storage. Here, `DaffAuthStorageService` is replaced by one that returns the token of the request's `Authorization` header, and the driver's `withAuth()` feature forwards it to Magento.

Node can't run the TypeScript sources of the drivers, because they rely on Angular's compiler for dependency injection. As such, `resolve-dist.mjs` points every `@daffodil` import at the package's build in `dist`, and `register.mjs` loads `@angular/compiler` so that Angular can finish compiling those builds as they load.

## Usage

Build the packages that the server imports (`@daffodil/core`, `@daffodil/driver`, `@daffodil/auth`, and `@daffodil/product`), then run the smoke check. It puts a fake Magento behind the server, so it needs no network:

```bash
npx nx run @daffodil/poc-graphql-server:smoke
```

It prints the product that the server answered with, followed by `ok`.

To run the server in front of a real Magento, set `MAGENTO_URL` to its GraphQL endpoint:

```bash
MAGENTO_URL=https://magento2.test/graphql npx nx run @daffodil/poc-graphql-server:serve
```

Then ask it for a product by SKU:

```bash
curl http://localhost:4000/graphql \
  -H 'content-type: application/json' \
  --data '{"query":"{ product(id: \"24-MB01\") { id products { name price in_stock } } }"}'
```

## What it doesn't cover

The schema in `src/schema.mts` is written by hand and only covers the three methods of `DaffProductDriver`. Drivers return TypeScript objects and can't describe themselves as a GraphQL schema, so every other model needs its schema written or generated from the model's interface. Some models don't map directly. For example, `DaffCart.totals` is a dictionary that is keyed by the name of the total, which GraphQL has no type for.

Mutations, the cart, and the Shopify drivers are untested. A few drivers read the browser directly (the HubSpot drivers read `document.cookie`) and won't run here as they are.

Finally, a storefront that talks to this server needs a driver of its own, whose transforms do nothing because the server has already done them. That driver doesn't exist yet.
