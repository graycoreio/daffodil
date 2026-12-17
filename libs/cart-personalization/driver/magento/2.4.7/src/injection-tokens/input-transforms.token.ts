import { Provider } from '@angular/core';

import { createMultiInjectionToken } from '@daffodil/core';
import { DaffPersonalizationInputBase } from '@daffodil/product-personalization';

import { MagentoCartPersonalizationInputTransform } from '../interfaces/public_api';

const {
  token: MAGENTO_CART_PERSONALIZATION_INPUT_TRANSFORMS,
  provider,
} = createMultiInjectionToken<MagentoCartPersonalizationInputTransform<any>>('MAGENTO_CART_PERSONALIZATION_INPUT_TRANSFORMS');

/**
 * Provides transforms for {@link MAGENTO_CART_PERSONALIZATION_INPUT_TRANSFORMS}.
 * A transform registered later for the same type replaces an earlier one.
 *
 * ```ts
 * providers: [
 *   ...provideMagentoCartPersonalizationInputTransforms({
 *     type: 'file',
 *     transform: (input) => ({ entered_options: [{ uid: input.optionId, value: input.value.url }] }),
 *   }),
 * ]
 * ```
 */
export function provideMagentoCartPersonalizationInputTransforms<T extends DaffPersonalizationInputBase = DaffPersonalizationInputBase>(
  ...transforms: Array<MagentoCartPersonalizationInputTransform<T>>
): Array<Provider> {
  return provider<MagentoCartPersonalizationInputTransform<T>>(...transforms);
}

export {
  /**
   * The transforms that turn personalization inputs into Magento add to cart input fields, one per personalization type.
   * The built-in transforms are registered by `provideDaffCartPersonalizationMagentoDriver`.
   */
  MAGENTO_CART_PERSONALIZATION_INPUT_TRANSFORMS,
};
