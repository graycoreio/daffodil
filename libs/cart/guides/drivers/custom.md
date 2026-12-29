---
description: Replace a @daffodil/cart driver with your own service, or override some of the methods of a packaged driver, in your Angular storefront.
---

# Custom driver

If the packaged Daffodil drivers don't satisfy the required use cases, they can be overriden by providing custom drivers. Create a service that implements the interface corresponding to the driver in question.

If custom behavior is not needed for all driver methods, unimplemented methods can be delegated to the original driver. The following example demonstrates overriding the `create` method of the `DaffCartDriver` while using Magento.

```ts
import {
  provideDaffCartDriver,
  DaffMagentoCartService,
} from '@daffodil/cart';

@Injectable({
  providedIn: 'root',
})

export class CustomMagentoCartService implements DaffCartServiceInterface {
  constructor(
    private cartDriver: DaffMagentoCartService,
  ) {}

  get(cartId: string): Observable<DaffCart> {
    return this.cartDriver.get(cartId);
  }

  create(): Observable<{id: string}> {
    // custom behavior
  }

  addToCart(productId: string, qty: number): Observable<DaffCart> {
    return this.cartDriver.addToCart(productId, qty);
  }

  clear(cartId: string): Observable<Partial<DaffCart>> {
    return this.cartDriver.clear(cartId);
  }
}

@NgModule({
  // ...
  providers: [
    provideDaffCartDriver(CustomMagentoCartService),
  ],
})
class AppModule {}
```
