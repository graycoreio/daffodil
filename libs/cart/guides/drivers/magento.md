---
description: Connect the cart of your Angular storefront to Magento, Mage-OS, or Adobe Commerce with the @daffodil/cart Magento driver.
---

# Magento

The `@daffodil/cart` Magento driver communicates with Magento through its GraphQL API.

## Usage

To set up the driver, add `provideDaffCartMagentoDriver` to the providers of your app config, after `provideMagentoDriver`:

```ts
import { ApplicationConfig } from '@angular/core';

import { provideDaffCartMagentoDriver } from '@daffodil/cart/driver/magento/auto';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver({ uri: 'https://www.example.com/graphql' }),
    provideDaffCartMagentoDriver(),
  ],
};
```

> [!NOTE]
> Only set up one `@daffodil/cart` driver at a time.

## Required Magento module

The Magento driver reads the `customer_address_id` field of a cart address. Magento doesn't have this field. Install [`graycore/magento2-quote-graphql-aux`](https://github.com/graycoreio/magento2-quote-graphql-aux) in your store to add it:

```bash
composer require graycore/magento2-quote-graphql-aux
bin/magento module:enable Graycore_QuoteGraphQlAux
bin/magento setup:upgrade
```

## Fragment introspection

If your store adds types to Magento's GraphQL schema, give the Magento driver the possible types of your store. Refer to [possible types](/libs/driver/guides/magento.md#possible-types) in the Magento guide for more information.

## Extensible GraphQL fragments

Arbitrary additional fields can be requested on the cart object. Inject a GraphQL document node containing fragments on the platform's cart type to define extra fields.

Use `provideDaffCartMagentoExtraCartFragments` to query additional fields on a Magento cart query. This applies to all of the driver calls that return a `DaffCart`, which is most of them.

The additional fields are present on the untyped `extra_attributes` field.

The following example demonstrates providing a GraphQL document using the `graphql-tag` library.

```ts
import { gql } from 'graphql-tag';

import {
  provideDaffCartMagentoExtraCartFragments,
  DaffCartFacade,
  DaffCartLoad,
  DaffCart,
} from '@daffodil/cart';

const extraCartFragment = gql`
  fragment ExtraCartFields on Cart {
    field1 {
      amount
    }
    shipping_addresses {
      field2 {
        value
      }
    }
  }
`;

@NgModule({
  // ...
  providers: [
    provideDaffCartMagentoExtraCartFragments(extraCartFragment),
  ],
})
class AppModule {}

@Component({})
class CartComponent implements OnInit {
  cart$: Observable<DaffCart>;
  field1$: Observable<{amount: number}>;
  field2$: Observable<{value: string}>;

  constructor(private cartFacade: DaffCartFacade) {}

  ngOnInit() {
    this.loadCart();
    this.cart$ = this.cartFacade.cart$;
    this.field1$ = this.cart$.pipe(
      map(cart => cart.extra_attributes?.field1),
    );
    this.field2$ = this.cart$.pipe(
      map(cart => cart.extra_attributes?.shipping_addresses?.[0]?.field2),
    );
  }

  private loadCart() {
    this.cartFacade.dispatch(new DaffCartLoad());
  }
}
```

> An extra cart fragment is defined and provided for the `DAFF_CART_MAGENTO_EXTRA_CART_FRAGMENTS` injection token. The `CartComponent` then loads the cart on initialization, which will query the cart and include the extra injected cart fields in the request. The component maps the extra fields from `cart.extra_attributes` to local fields.
