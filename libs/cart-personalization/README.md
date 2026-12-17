# @daffodil/cart-personalization

`@daffodil/cart-personalization` contains the models, state management, and drivers required to add personalized products to a cart in an Angular app. It extends `@daffodil/cart` with the personalization models of `@daffodil/product-personalization`.

## Installation

```
npm install @daffodil/cart-personalization --save
```

Install with yarn:
```
yarn add @daffodil/cart-personalization
```

## Usage

Provide the state extension and a driver after the cart ones:

```ts
providers: [
  provideDaffCartState(),
  provideDaffCartPersonalizationState(),
  provideDaffCartMagentoDriver(),
  provideDaffCartPersonalizationMagentoDriver(),
]
```

Add a personalized item by putting the personalization inputs from `DaffProductPersonalizationFacade.getInput` on the cart item input. Personalization is independent of the item type, so it works with simple, configurable, and composite inputs:

```ts
cartFacade.dispatch(new DaffCartItemAdd<DaffPersonalizedCartItemInput>({
  type: DaffCartItemInputType.Simple,
  productId: product.id,
  qty: 1,
  personalization,
}));
```

Cart items then have a `personalization` list of label/value pairs, available through `DaffCartPersonalizationFacade`.

The in-memory driver (`provideDaffCartPersonalizationInMemoryDriver`) adds the same product with a different personalization as a new cart item.
