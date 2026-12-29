import { createMultiInjectionToken } from '@daffodil/core';

import { DaffCartInMemoryCartTransform } from './type';

export const {
  /**
   * A multi-provider injection token for transforms of the carts that the in-memory backend returns.
   * The backend runs them, in the order that they are provided, on every cart that it returns.
   * Use it to add fields to the cart, as the driver of a platform would.
   *
   * @example Adding a field to every cart
   * ```ts
   * import { DaffCart } from '@daffodil/cart';
   * import { provideDaffCartInMemoryCartTransforms } from '@daffodil/cart/driver/in-memory';
   *
   * export const providers = [
   *   ...provideDaffCartInMemoryCartTransforms(
   *     (cart: DaffCart) => ({
   *       ...cart,
   *       extra_attributes: {
   *         ...cart.extra_attributes,
   *         numberOfCartItems: cart.items.length,
   *       },
   *     }),
   *   ),
   * ];
   * ```
   */
  token: DAFF_CART_IN_MEMORY_CART_TRANSFORMS,
  /**
   * Provides transforms of the carts that the in-memory backend returns.
   *
   * See {@link DAFF_CART_IN_MEMORY_CART_TRANSFORMS}.
   */
  provider: provideDaffCartInMemoryCartTransforms,
  /**
   * Provides factories of transforms of the carts that the in-memory backend returns.
   * A factory runs in an injection context, so it can inject what its transform needs.
   *
   * See {@link DAFF_CART_IN_MEMORY_CART_TRANSFORMS}.
   */
  factoryProvider: provideDaffCartInMemoryCartTransformFactories,
} = createMultiInjectionToken<DaffCartInMemoryCartTransform>('DAFF_CART_IN_MEMORY_CART_TRANSFORMS');
