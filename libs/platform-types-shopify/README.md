# @daffodil/platform-types-shopify

`@daffodil/platform-types-shopify` has the TypeScript types of the GraphQL schema of Shopify's [Storefront API](https://shopify.dev/docs/api/storefront). Use it when you write code against the responses of Shopify, such as a transform or a fragment of a Shopify driver.

## Overview

The types are generated from the schema of the version of the Storefront API that the Shopify drivers call.

The package only has types. It adds nothing to the JavaScript of your storefront.

## Installation

To install `@daffodil/platform-types-shopify`, use the following commands in your terminal.

Install with npm:

```bash
npm install @daffodil/platform-types-shopify --save-dev
```

Install with yarn:

```bash
yarn add @daffodil/platform-types-shopify --dev
```

## Usage

Import the types from `@daffodil/platform-types-shopify`:

```ts
import { ShopifyMoneyV2 } from '@daffodil/platform-types-shopify';

export const formatPrice = (price: ShopifyMoneyV2): string => `${price.amount} ${price.currencyCode}`;
```

The name of a type is the name of the type in Shopify's schema, with `Shopify` in front of it.
