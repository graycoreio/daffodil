# @daffodil/product-personalization

`@daffodil/product-personalization` contains the models, state management, and drivers required to support product personalization (customizable options) in an Angular app. It extends `@daffodil/product`.

## Installation

```
npm install @daffodil/product-personalization --save
```

Install with yarn:
```
yarn add @daffodil/product-personalization
```

## Usage

Provide the state and a driver:

```ts
providers: [
  provideDaffProductState(),
  provideDaffProductPersonalizationState(),
  provideDaffProductMagentoDriver(),
  provideDaffProductPersonalizationMagentoDriver(),
]
```

A loaded `DaffPersonalizableProduct` has a `personalization` list of options. The built-in option types are `text`, `select`, `swatch`, `multiselect`, and `date`. Record the shopper's values with `DaffProductPersonalizationApply`, then read the results from `DaffProductPersonalizationFacade`:

```ts
facade.dispatch(new DaffProductPersonalizationApply(product.id, option.id, 'Ada'));

facade.isValid(product.id);   // false until every required option has a valid value
facade.getPrice(product.id);  // the discounted product price plus surcharges
facade.getInput(product.id);  // the personalization to add to the cart item input
```

See the guides for [custom personalization types](./guides/custom-types.md) and the [Magento driver](./guides/magento.md).
