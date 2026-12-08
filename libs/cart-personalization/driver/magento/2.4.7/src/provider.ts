import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';

import {
  provideDaffCartMagentoCartItemTransforms,
  provideDaffCartMagentoExtraCartFragments,
  provideMagentoCartItemInputTransformFactories,
} from '@daffodil/cart/driver/magento/2.4.7';

import { magentoCartPersonalizationFragment } from './fragments/public_api';
import {
  MAGENTO_CART_PERSONALIZATION_INPUT_TRANSFORMS,
  provideMagentoCartPersonalizationInputTransforms,
} from './injection-tokens/public_api';
import {
  MAGENTO_CART_PERSONALIZATION_BUILT_IN_INPUT_TRANSFORMS,
  magentoCartPersonalizationCartItemTransform,
  magentoCartPersonalizationInputTransform,
} from './transforms/public_api';

/**
 * Adds personalization to the Magento cart driver.
 * Cart items are loaded with their customizable options, and added items send their personalization to Magento.
 *
 * Provide this after `provideDaffCartMagentoDriver`.
 */
export const provideDaffCartPersonalizationMagentoDriver = (): EnvironmentProviders => makeEnvironmentProviders([
  ...provideMagentoCartPersonalizationInputTransforms(...MAGENTO_CART_PERSONALIZATION_BUILT_IN_INPUT_TRANSFORMS),
  ...provideDaffCartMagentoExtraCartFragments(magentoCartPersonalizationFragment),
  ...provideDaffCartMagentoCartItemTransforms(magentoCartPersonalizationCartItemTransform),
  ...provideMagentoCartItemInputTransformFactories(() => magentoCartPersonalizationInputTransform(inject(MAGENTO_CART_PERSONALIZATION_INPUT_TRANSFORMS))),
]);
