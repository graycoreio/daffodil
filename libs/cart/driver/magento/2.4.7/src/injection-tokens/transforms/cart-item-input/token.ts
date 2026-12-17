import { createMultiInjectionToken } from '@daffodil/core';

import { MagentoCartItemInputTransform } from '../../../interfaces/cart-item-input-transform.type';

export const {
  /**
   * Transforms that run on the Magento cart item input after the built-in input transform
   * for the cart item's type. They run in the order they are provided.
   * Use them to add extra data to the add to cart mutation, such as `entered_options`.
   */
  token: MAGENTO_CART_ITEM_INPUT_TRANSFORMS,

  /**
   * Provides transforms for {@link MAGENTO_CART_ITEM_INPUT_TRANSFORMS}.
   *
   * ```ts
   * providers: [
   *   ...provideMagentoCartItemInputTransforms(myTransform),
   * ]
   * ```
   */
  provider: provideMagentoCartItemInputTransforms,

  /**
   * Provides factories for {@link MAGENTO_CART_ITEM_INPUT_TRANSFORMS}.
   * The factories run in an injection context.
   */
  factoryProvider: provideMagentoCartItemInputTransformFactories,
} = createMultiInjectionToken<MagentoCartItemInputTransform>('MAGENTO_CART_ITEM_INPUT_TRANSFORMS');
