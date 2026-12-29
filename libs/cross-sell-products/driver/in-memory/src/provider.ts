import {
  inject,
  makeEnvironmentProviders,
} from '@angular/core';

import { DaffCart } from '@daffodil/cart';
import { provideDaffCartInMemoryCartTransformFactories } from '@daffodil/cart/driver/in-memory';
// adds the `crossSells` field to `DaffCart` in every app that imports this driver
import '@daffodil/cross-sell-products/driver/declare';
import { DaffInMemoryBackendProductService } from '@daffodil/product/driver/in-memory';

/**
 * The most cross-sell products that the in-memory driver adds to a cart.
 */
const MAX_CROSS_SELL_PRODUCTS = 3;

/**
 * Main provider entrypoint for `@daffodil/cross-sell-products/driver/in-memory`.
 * It adds products of the in-memory product backend that are not in the cart to every cart that the in-memory cart backend returns.
 */
export const provideInMemoryCrossSellProductsDriver = () => makeEnvironmentProviders([
  provideDaffCartInMemoryCartTransformFactories(() => {
    const productBackend = inject(DaffInMemoryBackendProductService);
    return (cart: DaffCart): DaffCart => ({
      ...cart,
      crossSells: productBackend.products
        .filter((product) => !(cart.items ?? []).some((item) => item.product_id === product.id))
        .slice(0, MAX_CROSS_SELL_PRODUCTS),
    });
  }),
]);
