import {
  DaffCartItem,
  DaffCartItemInput,
} from '@daffodil/cart';
import { createMultiInjectionToken } from '@daffodil/core';
import { DaffProduct } from '@daffodil/product';

/**
 * Modifies a new cart item built from a cart item input.
 *
 * @param item The cart item as built so far.
 * @param input The cart item input that was added.
 * @param product The product being added, or `undefined` if the in-memory product backend does not have it.
 */
export type DaffCartInMemoryCartItemInputTransform<
  T extends DaffCartItem = DaffCartItem,
  V extends DaffCartItemInput = DaffCartItemInput,
  P extends DaffProduct = DaffProduct,
> = (item: T, input: V, product: P) => T;

export const {
  /**
   * Extra transforms that the in-memory cart items backend runs on a new cart item.
   * They run in the order they are provided, after the input fields have been copied onto the item.
   */
  token: DAFF_CART_IN_MEMORY_EXTRA_CART_ITEM_INPUT_TRANSFORMS,

  /**
   * Provides transforms for {@link DAFF_CART_IN_MEMORY_EXTRA_CART_ITEM_INPUT_TRANSFORMS}.
   *
   * ```ts
   * providers: [
   *   ...provideDaffCartInMemoryExtraCartItemInputTransforms(myTransform),
   * ]
   * ```
   */
  provider: provideDaffCartInMemoryExtraCartItemInputTransforms,

  /**
   * Provides factories for {@link DAFF_CART_IN_MEMORY_EXTRA_CART_ITEM_INPUT_TRANSFORMS}. The factories run in an injection context.
   */
  factoryProvider: provideDaffCartInMemoryExtraCartItemInputTransformFactories,
} = createMultiInjectionToken<DaffCartInMemoryCartItemInputTransform>('DAFF_CART_IN_MEMORY_EXTRA_CART_ITEM_INPUT_TRANSFORMS');
