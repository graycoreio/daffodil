# @daffodil/platform-types-magento

`@daffodil/platform-types-magento` has the TypeScript types of Magento's GraphQL schema, for each version of Magento that Adobe supports. In a Daffodil storefront, you import them from the [`auto` entry point](#with-daffodil), which follows the Magento version in your build configuration. The package also has an entry point for each version, for projects that don't use Daffodil.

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

> [!TIP]
> This package is an **optional** dependency of many of Daffodil's packages that have Magento drivers. It is not installed by default. However, if you want strict typing on:
>
> 1. The Magento responses that Daffodil's drivers process, specifically type-checked against your version of Magento.
> 2. The customizations that you give to a driver, such as transforms
>
> We strongly encourage you to install this package.
>
> Additionally, if you have set `skipLibCheck: false` in your `tsconfig.json`, you will need this package, otherwise your builds will fail with:
>
> ```text
> error TS2307: Cannot find module '@daffodil/platform-types-magento/auto' or its corresponding type declarations.
> ```

## Usage

The name of a type is the same name as that type in Magento's schema, with `Magento` in front of it. For example, the `Cart` type of the schema is `MagentoCart`.

### With Daffodil

If you're using Daffodil, import the types from `@daffodil/platform-types-magento/auto`. It has the types of the Magento version that you set in the [`drivers` option](/docs/guides/developer-tools/workspace-configuration.md#application-builder) of your build configuration, and Daffodil's Magento drivers import their types from it as well. As a result, your code and the drivers always read the same types:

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

> [!WARNING]
> Without a Magento version in `drivers`, `auto` has **no types** and the import fails with:
>
> ```text
> error TS2305: Module '"@daffodil/platform-types-magento/auto"' has no exported member 'MagentoCart'.
> ```

#### The types that the drivers use

Daffodil's Magento drivers import their types from the `auto` entry point, `@daffodil/platform-types-magento/auto`, whether they are [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers) or drivers that you pin to a version.

The `auto` entry point has no types of its own. Instead, the package exports the types of each Magento version under a build condition, such as `platform-types-magento-magento-2.4.7`. Daffodil's [builders](/docs/guides/developer-tools/workspace-configuration.md#builders) read the Magento version in the [`drivers` option](/docs/guides/developer-tools/workspace-configuration.md#application-builder) of your build configuration and set the matching condition, so that `auto` resolves to the types of that version. They select the version of the types [the same way that they select a driver](/docs/guides/essentials/drivers.md#how-a-version-is-selected). For example, `2.4.7-p11` gets the types of `2.4.7`.

> [!NOTE]
> Without a platform version, no condition is set, which is why `auto` has no types. This is **intentional**. If `auto` fell back to the types of some version, your code would be checked against a version of Magento that your store may not run which would lead to very subtle and hard to catch runtime errors.

### Without Daffodil

If you're not using Daffodil, you may also use this package as a source of Typescript types for Magento. Each version of Magento also has its own entry point, named after the version (without patch suffixes). If you're not using Daffodil, import the types from the entry point of the version that your store runs:

```ts
import { MagentoMoney } from '@daffodil/platform-types-magento/2.4.7';

export const formatPrice = (price: MagentoMoney): string => `${price.value ?? 0} ${price.currency ?? ''}`;
```

> [!NOTE]
> The types of a version always follow its most recent patch release. For example, the types of `2.4.7` are the types of the newest `2.4.7-p` release.
>
> When Adobe ends its support for a version of Magento, the entry point of that version is removed from the package.

## Overriding the types

Since these types are generated from a "stock" Magento store, the types of this package don't have the fields that your store adds, and as such, a transform that you give to a driver can't read them. Because the drivers import all of their types from `auto`, you can replace the types for every driver at once by mapping that entry point to a file of your own with `paths` in your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": {
      "@daffodil/platform-types-magento/auto": ["./src/app/magento-types.ts"]
    }
  }
}
```

TypeScript then reads your store's types, instead of the types of a stock Magento store, wherever a driver or your own code imports from `auto`. The simplest way to get such a file is to [generate it from the schema of your store](/libs/driver/guides/magento.md#generate-the-types).

> [!WARNING]
> With the entry in place, the Magento version in `drivers` no longer decides the types of the drivers, so generate the file again each time you upgrade your store.
