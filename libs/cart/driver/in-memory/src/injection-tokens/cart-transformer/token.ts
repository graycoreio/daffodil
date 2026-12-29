import { inject } from '@angular/core';
import { RequestInfo } from 'angular-in-memory-web-api';

import { DaffCart } from '@daffodil/cart';
import { createSingleInjectionToken } from '@daffodil/core';

import { daffCartInMemoryTransformCart } from '../../helpers/transform-cart';
import { DAFF_CART_IN_MEMORY_CART_TRANSFORMS } from '../cart-transforms/token';
import { DAFF_CART_IN_MEMORY_EXTRA_ATTRIBUTES_HOOK } from '../extra-attributes-hook.token';

/**
 * A function that prepares a cart to be returned by the in-memory backend.
 * It takes the request, the cart to return, and the cart that the extra attributes hook is called with, if it is not the cart to return.
 *
 * @docs-private
 */
export type DaffCartInMemoryCartTransformer = (reqInfo: RequestInfo, cart: DaffCart, storedCart?: DaffCart) => DaffCart;

export const {
  /**
   * The function that the in-memory backend services prepare every cart that they return with.
   * It is {@link daffCartInMemoryTransformCart} with the extra attributes hook and the cart transforms of the injector.
   *
   * @docs-private
   */
  token: DAFF_CART_IN_MEMORY_CART_TRANSFORMER,
} = createSingleInjectionToken<DaffCartInMemoryCartTransformer>(
  'DAFF_CART_IN_MEMORY_CART_TRANSFORMER',
  {
    factory: () => {
      const extraAttributesHook = inject(DAFF_CART_IN_MEMORY_EXTRA_ATTRIBUTES_HOOK);
      const transforms = inject(DAFF_CART_IN_MEMORY_CART_TRANSFORMS);

      return (reqInfo, cart, storedCart) => daffCartInMemoryTransformCart(reqInfo, cart, extraAttributesHook, transforms, storedCart);
    },
  },
);
