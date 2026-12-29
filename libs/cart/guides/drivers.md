---
description: Set up a @daffodil/cart driver to manage the cart of your Angular storefront with Magento, or with the in-memory driver for development.
---

# Drivers

`@daffodil/cart` can interface with supported platforms through drivers. Choose the driver that corresponds to the platform of choice and follow the linked guide to set it up.

| Driver                                              | Use it for                                                                       |
| --------------------------------------------------- | -------------------------------------------------------------------------------- |
| [In-memory](/libs/cart/guides/drivers/in-memory.md) | Development and testing without a platform.                                      |
| [Magento](/libs/cart/guides/drivers/magento.md)     | Magento Open Source, Mage-OS, Adobe Commerce.                                    |
| [Custom](/libs/cart/guides/drivers/custom.md)       | A platform that has no driver, or a change to the behavior of a packaged driver. |

> [!NOTE]
> Only set up one `@daffodil/cart` driver at a time.

## Usage

The drivers can be injected into components and invoked directly. The following example shows how to list the items in the cart and add a simple item to the cart.

```ts
import {
  DaffCartItemServiceInterface,
  DaffCartItemDriver,
  DaffCartItemInput,
  DaffCartItemInputType,
  DaffCartItem,
} from '@daffodil/cart';

export class CartItemComponent implements OnInit {
  items$: Observable<DaffCartItem[]>;

  constructor(@Inject(DaffCartItemDriver) public cartItemDriver: DaffCartItemServiceInterface) {}

  ngOnInit() {
    // load the cart items
    this.items$ = this.cartItemDriver.list('cartId');
  }

  addSimpleItem(productId: string, qty: number) {
    const input: DaffCartItemInput = {
      type: DaffCartItemInputType.Simple,
      productId,
      qty,
    };
    this.items$ = this.cartItemDriver.add('cartId', input).pipe(map((cart) => cart.items));
  }
}
```
