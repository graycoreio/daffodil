# @daffodil/platform-types-magento

`@daffodil/platform-types-magento` has the TypeScript types of Magento's GraphQL schema, for each version of Magento that Adobe supports. Use it when you write code against the responses of Magento, such as a transform or a fragment of a Magento driver.

## Overview

The types are generated from the GraphQL schema of a new install of Magento Open Source, so they don't include the fields that your store adds with extensions or custom attributes.

The package only has types, and as such, it adds nothing to the JavaScript of your storefront.

## Installation

To install `@daffodil/platform-types-magento`, use the following commands in your terminal.

Install with npm:

```bash
npm install @daffodil/platform-types-magento --save-dev
```

Install with yarn:

```bash
yarn add @daffodil/platform-types-magento --dev
```

Daffodil's Magento drivers list this package as an optional peer dependency, so you need to install it yourself in a storefront that uses one. Unfortunately, nothing tells you when it's missing. With `skipLibCheck` on (the default of the Angular CLI), the storefront still builds, but the Magento types of the drivers become `any` and TypeScript **no longer checks your code** against them.

## Usage

Each version of Magento has its own entry point, named after the version. Import the types from the entry point of the version that your store runs:

```ts
import { MagentoMoney } from '@daffodil/platform-types-magento/2.4.7';

export const formatPrice = (price: MagentoMoney): string => `${price.value ?? 0} ${price.currency ?? ''}`;
```

The name of a type is the name of the type in Magento's schema, with `Magento` in front of it.

> [!NOTE]
> When Adobe ends its support for a version of Magento, the entry point of that version is removed from the package.

## The types that the drivers use

Daffodil's Magento drivers import their types from a separate entry point, `@daffodil/platform-types-magento/auto`. It has the types of the Magento version that you set in the [`drivers` option](/docs/guides/developer-tools/workspace-configuration.md#application-builder) of your build configuration, for [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers) and for drivers that you pin to a version alike.

Without a platform version, `auto` has **no types**. Your code that imports from it then fails to build, with an error like `Module '"@daffodil/platform-types-magento/auto"' has no exported member 'MagentoCart'`. The drivers fail the same way with `skipLibCheck` off. With it on, they still build, but their Magento types become `any`, as they do when the package is missing.

In code that works with a driver, such as a transform, you can simply import from `auto` as well, so that your code and the driver always read the same types:

```ts
import { DaffCart } from '@daffodil/cart';
import { provideDaffCartMagentoCartTransforms } from '@daffodil/cart/driver/magento/auto';
import type { MagentoCart } from '@daffodil/platform-types-magento/auto';

export const provideCartItemCount = () => provideDaffCartMagentoCartTransforms(
  (daffCart: DaffCart, magentoCart: MagentoCart) => ({
    ...daffCart,
    itemCount: magentoCart.items?.length ?? 0,
  }),
);
```

If you need the drivers to know the fields that your extensions add, you can [type them against the schema of your own store](/libs/driver/guides/magento.md#use-your-types-in-the-drivers).
