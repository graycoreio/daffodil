import {
  EnvironmentProviders,
  makeEnvironmentProviders,
  inject,
} from '@angular/core';

import { daffProviderFeatureProviders } from '@daffodil/core';
import {
  provideDaffProductMagentoExtraProductPreviewTransforms,
  MagentoProductTypeEnum,
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_TRANSFORMS,
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS,
  MagentoProductDriverFeature,
  makeMagentoProductDriverFeature,
} from '@daffodil/product/driver/magento/2.4.7';

import { magentoConfigurableProductFragment } from './fragments/configurable-product';
import { DAFF_PRODUCT_CONFIGURABLE_MAGENTO_EXTRA_VARIANT_FRAGMENTS } from './injection-tokens/public_api';
import { MagentoConfigurableProduct } from './models/configurable-product';
import { MagentoConfigurableProductTransformer } from './transforms/configurable-product-transformers';

/**
 * Provides the product fragment and transformer for configurable products.
 * A feature for {@link provideDaffProductMagentoDriver}.
 *
 * @example Providing the product driver with this feature
 * ```ts
 * import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/2.4.7';
 * import { withMagentoProductConfigurable } from '@daffodil/product-configurable/driver/magento/2.4.7';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductMagentoDriver(withMagentoProductConfigurable()),
 *   ],
 * };
 * ```
 */
export const withMagentoProductConfigurable = (): MagentoProductDriverFeature => makeMagentoProductDriverFeature([
  MagentoConfigurableProductTransformer,
  {
    provide: DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS,
    multi: true,
    useFactory: () =>
      magentoConfigurableProductFragment(inject(DAFF_PRODUCT_CONFIGURABLE_MAGENTO_EXTRA_VARIANT_FRAGMENTS)),
  },
  {
    provide: DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_TRANSFORMS,
    multi: true,
    useFactory: () => {
      const transformer = inject(MagentoConfigurableProductTransformer);
      return (daffProduct, magentoProduct) =>
        magentoProduct.__typename === MagentoProductTypeEnum.ConfigurableProduct
          ? transformer.transform(daffProduct, magentoProduct)
          : daffProduct;
    },
  },
  // stub out configurable fields for a preview
  ...provideDaffProductMagentoExtraProductPreviewTransforms<MagentoConfigurableProduct>(
    (daffProduct, magentoProduct) =>
      magentoProduct.__typename === MagentoProductTypeEnum.ConfigurableProduct
        ? {
          ...daffProduct,
          variants: [],
          configurableAttributes: [],
        }
        : daffProduct,
  ),
]);

/**
 * Provides the product fragment for configurable products along with a configurable product transformer.
 *
 * @deprecated in favor of {@link withMagentoProductConfigurable}, passed to {@link provideDaffProductMagentoDriver}: `provideDaffProductMagentoDriver(withMagentoProductConfigurable())`.
 */
export const provideDaffProductConfigurableMagentoDriver = (): EnvironmentProviders => makeEnvironmentProviders(daffProviderFeatureProviders([withMagentoProductConfigurable()]));
