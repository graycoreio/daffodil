# Custom personalization types

`@daffodil/product-personalization` ships five types: `text`, `select`, `swatch`, `multiselect`, and `date`. An app can add its own types. A type is defined by the shape of the value the shopper submits and the shape of the option's values. If a new kind of option only renders differently from a built-in one, use the built-in type and read its `display` hint instead.

This guide adds a `file` type, where the shopper uploads an image to print on the product. The app uploads the file to its own storage and submits the file's URL.

## 1. Models

Declare the option and the input with the generic base interfaces:

```ts
import {
  DaffPersonalizationInputBase,
  DaffPersonalizationOption,
  DaffPersonalizationOptionBase,
  DaffPersonalizableProduct,
} from '@daffodil/product-personalization';

export interface MyFileOption extends DaffPersonalizationOptionBase<'file'> {
  extensions: Array<string>;
  maxSize?: number;
}

export type MyFileInput = DaffPersonalizationInputBase<'file', { url: string; name: string }>;

export type MyProduct = DaffPersonalizableProduct<DaffPersonalizationOption | MyFileOption>;
```

## 2. Runtime behavior

Register a type definition. `DaffProductPersonalizationFacade` uses it to check required values, validate values, and compute surcharges. The in-memory cart driver uses `toApplied` to build the cart item's personalization.

```ts
import {
  DaffPersonalizationTypeDefinition,
  provideDaffPersonalizationTypes,
} from '@daffodil/product-personalization';

const myFileType: DaffPersonalizationTypeDefinition<MyFileOption, MyFileInput['value']> = {
  type: 'file',
  isEmpty: (value) => !value?.url,
  validate: (option, value) =>
    option.extensions.some((ext) => value.name.endsWith(ext))
      ? []
      : [{ optionId: option.id, code: 'invalidExtension' }],
  priceAdjustment: () => 0,
  toApplied: (option, value) => ({
    optionId: option.id,
    label: option.label,
    values: [{ id: null, label: value.name }],
  }),
};

providers: [
  ...provideDaffPersonalizationTypes(myFileType),
]
```

## 3. Magento product driver

Fetch the option's fields with an extra option fragment, then map the Magento option to your model. Magento's `value` field has a different type for each option type, so alias it.

```ts
import { gql } from 'apollo-angular';

import {
  provideMagentoProductPersonalizationExtraOptionFragments,
  provideMagentoProductPersonalizationOptionTransforms,
  magentoProductPersonalizationTransformOptionBase,
} from '@daffodil/product-personalization/driver/magento/2.4.7';

providers: [
  ...provideMagentoProductPersonalizationExtraOptionFragments(gql`
    fragment myFileOption on CustomizableFileOption {
      file_value: value {
        uid
        file_extension
      }
    }
  `),
  ...provideMagentoProductPersonalizationOptionTransforms({
    typename: 'CustomizableFileOption',
    transform: (option: any): MyFileOption => ({
      ...magentoProductPersonalizationTransformOptionBase(option, 'file'),
      extensions: option.file_value.file_extension.split(',').map((ext) => ext.trim()),
    }),
  }),
]
```

The same two providers also map a custom Magento option type onto a built-in Daffodil type. For example, an app with a Magento module that exposes swatch options can transform them into `DaffSwatchPersonalizationOption`s.

## 4. Magento cart driver

Tell the cart driver how to send the value to Magento:

```ts
import { provideMagentoCartPersonalizationInputTransforms } from '@daffodil/cart-personalization/driver/magento/2.4.7';

providers: [
  ...provideMagentoCartPersonalizationInputTransforms<MyFileInput>({
    type: 'file',
    transform: (input) => ({ entered_options: [{ uid: input.optionId, value: input.value.url }]}),
  }),
]
```

Magento's cart GraphQL cannot upload files, so the Magento backend must accept the URL for this option. Adding an item whose personalization type has no input transform throws `DaffCartPersonalizationUnsupportedTypeError`.

## 5. Testing

Register a factory so that `DaffPersonalizationOptionKindFactory` and the in-memory product driver can generate your options:

```ts
import { provideDaffPersonalizationOptionKindFactories } from '@daffodil/product-personalization/testing';

providers: [
  provideDaffPersonalizationOptionKindFactories(MyFileOptionFactory),
]
```

## 6. Rendering

Daffodil does not ship personalization components. Render each option by switching on `option.type`, and dispatch `DaffProductPersonalizationApply` when the shopper changes a value.
