import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';

import { daffProviderFeatureProviders } from '@daffodil/core';
import {
  MagentoProductTypeEnum,
  provideDaffProductMagentoExtraProductPreviewTransforms,
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_TRANSFORMS,
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS,
  MagentoProductDriverFeature,
  makeMagentoProductDriverFeature,
} from '@daffodil/product/driver/magento/2.4.7';

import { magentoBundledProductFragment } from './fragments/bundled-product';
import {
  DAFF_PRODUCT_COMPOSITE_MAGENTO_EXTRA_ITEM_FRAGMENTS,
  DAFF_PRODUCT_COMPOSITE_MAGENTO_EXTRA_OPTION_FRAGMENTS,
} from './injection-tokens/public_api';
import { MagentoBundledProduct } from './models/public_api';
import {
  MagentoBundledProductItemTransformer,
  MagentoBundledProductTransformer,
} from './transforms/public_api';

/**
 * Provides the product fragment and transformer for composite products.
 * A feature for {@link provideDaffProductMagentoDriver}.
 *
 * @example Providing the product driver with this feature
 * ```ts
 * import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/2.4.7';
 * import { withMagentoProductComposite } from '@daffodil/product-composite/driver/magento/2.4.7';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductMagentoDriver(withMagentoProductComposite()),
 *   ],
 * };
 * ```
 */
export const withMagentoProductComposite = (): MagentoProductDriverFeature => makeMagentoProductDriverFeature([
  MagentoBundledProductTransformer,
  MagentoBundledProductItemTransformer,
  {
    provide: DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS,
    useFactory: () => magentoBundledProductFragment(
      inject(DAFF_PRODUCT_COMPOSITE_MAGENTO_EXTRA_ITEM_FRAGMENTS),
      inject(DAFF_PRODUCT_COMPOSITE_MAGENTO_EXTRA_OPTION_FRAGMENTS),
    ),
    multi: true,
  },
  {
    provide: DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_TRANSFORMS,
    useFactory: () => {
      const transformer = inject(MagentoBundledProductTransformer);
      return (daffProduct, magentoProduct) =>
        magentoProduct.__typename === MagentoProductTypeEnum.BundledProduct
          ? transformer.transform(daffProduct, magentoProduct)
          : daffProduct;
    },
    multi: true,
  },
  // stub out composite fields for a preview
  ...provideDaffProductMagentoExtraProductPreviewTransforms<MagentoBundledProduct>(
    (daffProduct, magentoProduct) =>
      magentoProduct.__typename === MagentoProductTypeEnum.BundledProduct
        ? {
          ...daffProduct,
          items: [],
          price: 0,
          discount: {
            amount: 0,
            percent: 0,
          },
        }
        : daffProduct,
  ),
]);

/**
 * Provides the product fragment for composite products along with a composite product transformer.
 *
 * @deprecated in favor of {@link withMagentoProductComposite}, passed to {@link provideDaffProductMagentoDriver}: `provideDaffProductMagentoDriver(withMagentoProductComposite())`.
 */
export const provideDaffProductCompositeMagentoDriver = (): EnvironmentProviders => makeEnvironmentProviders(daffProviderFeatureProviders([withMagentoProductComposite()]));
