---
description: Use your own cart model with @daffodil/cart through the generic types of its state and drivers.
---

# Extensions

`@daffodil/cart` provides a number of extension mechanisms so that it can be customized to fit specific needs.

- To use your own model of the cart, see [generic models](/libs/cart/guides/extensions.md#generic-models).
- To replace a driver, see the [custom driver guide](/libs/cart/guides/drivers/custom.md).
- To request extra fields from Magento, see [extensible GraphQL fragments](/libs/cart/guides/drivers/magento.md#extensible-graphql-fragments) in the Magento driver guide.
- To add fields to the carts of the in-memory driver, see [cart transforms](/libs/cart/guides/drivers/in-memory.md#cart-transforms) in the in-memory driver guide.

## Generic models

All Daffodil layers can operate on generic extensions of vanilla Daffodil models. Custom models can therefore be used while retaining type safety. The following example illustrates customizing the cart model with the cart facade.

```ts
import {
  DaffCartFacade,
  DaffCart,
} from '@daffodil/cart';

interface CustomCart extends DaffCart {
  customField: string;
}

@Component({})
class CartComponent implements OnInit {
  cart$: Observable<CustomCart>;

  constructor(private cartFacade: DaffCartFacade<CustomCart>) {}

  ngOnInit() {
    // this.cartFacade.cart$ is of type CustomCart
    this.cart$ = this.cartFacade.cart$;
  }
}
```
