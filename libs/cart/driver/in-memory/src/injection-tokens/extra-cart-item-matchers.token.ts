import {
  DaffCartItem,
  DaffCartItemInput,
} from '@daffodil/cart';
import { createMultiInjectionToken } from '@daffodil/core';

/**
 * Decides whether a cart item input should be merged into an existing cart item.
 * Return `false` to have the input added as a new cart item.
 */
export type DaffCartInMemoryCartItemMatcher<T extends DaffCartItem = DaffCartItem, V extends DaffCartItemInput = DaffCartItemInput> =
  (item: T, input: V) => boolean;

export const {
  /**
   * Extra matchers that the in-memory cart items backend checks before merging an added item into an existing one.
   * An input is merged into an existing cart item only when the product IDs match and every matcher returns true.
   */
  token: DAFF_CART_IN_MEMORY_EXTRA_CART_ITEM_MATCHERS,

  /**
   * Provides matchers for {@link DAFF_CART_IN_MEMORY_EXTRA_CART_ITEM_MATCHERS}.
   *
   * ```ts
   * providers: [
   *   ...provideDaffCartInMemoryExtraCartItemMatchers(myMatcher),
   * ]
   * ```
   */
  provider: provideDaffCartInMemoryExtraCartItemMatchers,

  /**
   * Provides factories for {@link DAFF_CART_IN_MEMORY_EXTRA_CART_ITEM_MATCHERS}. The factories run in an injection context.
   */
  factoryProvider: provideDaffCartInMemoryExtraCartItemMatcherFactories,
} = createMultiInjectionToken<DaffCartInMemoryCartItemMatcher>('DAFF_CART_IN_MEMORY_EXTRA_CART_ITEM_MATCHERS');
