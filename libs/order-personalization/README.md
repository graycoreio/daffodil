# @daffodil/order-personalization

`@daffodil/order-personalization` contains the models, state management, and drivers required to display the personalization of ordered items in an Angular app. It extends `@daffodil/order` (and `@daffodil/customer-order`) with the personalization models of `@daffodil/product-personalization`.

## Installation

```
npm install @daffodil/order-personalization --save
```

Install with yarn:
```
yarn add @daffodil/order-personalization
```

## Usage

Provide a driver after the order driver:

```ts
providers: [
  provideDaffOrderMagentoDriver(),
  provideDaffOrderPersonalizationMagentoDriver(),
]
```

Order items then have a `personalization` list of label/value pairs. `DaffOrderPersonalizationFacade` selects it by item position, because Magento does not report order item IDs. The package has no reducers of its own, because the personalization is loaded with the order.

If you use `@daffodil/customer-order`, also provide `provideDaffCustomerOrderPersonalizationMagentoDriver`. See the Magento limitations in `@daffodil/product-personalization`'s [Magento guide](../product-personalization/guides/magento.md).
