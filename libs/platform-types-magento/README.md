# @daffodil/platform-types-magento

`@daffodil/platform-types-magento` has the TypeScript types of Magento's GraphQL schema, for each version of Magento that Adobe supports. Use it when you write code against the responses of Magento, such as a transform or a fragment of a Magento driver.

## Overview

The types are generated from the GraphQL schema of a new install of Magento Open Source. They don't include the fields that your store adds with extensions or custom attributes.

The package only has types. It adds nothing to the JavaScript of your storefront.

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

## Usage

Each version of Magento has its own entry point, named after the version. Import the types from the entry point of the version that your store runs:

```ts
import { MagentoMoney } from '@daffodil/platform-types-magento/2.4.7';

export const formatPrice = (price: MagentoMoney): string => `${price.value ?? 0} ${price.currency ?? ''}`;
```

The name of a type is the name of the type in Magento's schema, with `Magento` in front of it.

> [!NOTE]
> When Adobe ends its support for a version of Magento, the entry point of that version is removed from the package.
