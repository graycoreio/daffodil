import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';

import {
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS,
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_TRANSFORMS,
  provideDaffProductMagentoExtraProductPreviewTransforms,
} from '@daffodil/product/driver/magento/2.4.7';

import { magentoPersonalizableProductFragment } from './fragments/public_api';
import {
  MAGENTO_PRODUCT_PERSONALIZATION_EXTRA_OPTION_FRAGMENTS,
  MAGENTO_PRODUCT_PERSONALIZATION_OPTION_TRANSFORMS,
  provideMagentoProductPersonalizationOptionTransforms,
} from './injection-tokens/public_api';
import {
  MAGENTO_PRODUCT_PERSONALIZATION_BUILT_IN_OPTION_TRANSFORMS,
  magentoProductPersonalizationProductTransform,
} from './transforms/public_api';

/**
 * Adds product personalization to the Magento product driver.
 * Full product loads fetch the product's customizable options. Product previews get an empty `personalization` list.
 *
 * Provide this after `provideDaffProductMagentoDriver`.
 */
export const provideDaffProductPersonalizationMagentoDriver = (): EnvironmentProviders => makeEnvironmentProviders([
  ...provideMagentoProductPersonalizationOptionTransforms(...MAGENTO_PRODUCT_PERSONALIZATION_BUILT_IN_OPTION_TRANSFORMS),
  {
    provide: DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS,
    useFactory: () => magentoPersonalizableProductFragment(inject(MAGENTO_PRODUCT_PERSONALIZATION_EXTRA_OPTION_FRAGMENTS)),
    multi: true,
  },
  {
    provide: DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_TRANSFORMS,
    useFactory: () => magentoProductPersonalizationProductTransform(inject(MAGENTO_PRODUCT_PERSONALIZATION_OPTION_TRANSFORMS)),
    multi: true,
  },
  ...provideDaffProductMagentoExtraProductPreviewTransforms((daffProduct) => ({
    personalization: [],
    ...daffProduct,
  })),
]);
