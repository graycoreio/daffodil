import {
  inject,
  makeEnvironmentProviders,
} from '@angular/core';

import { DaffCart } from '@daffodil/cart';
import {
  provideDaffCartMagentoExtraCartFragmentFactories,
  provideDaffCartMagentoCartTransformFactories,
} from '@daffodil/cart/driver/magento/2.4.7';
// adds the `crossSells` field to `DaffCart` in every app that imports this driver
import '@daffodil/cross-sell-products/driver/declare';
import type { MagentoCart } from '@daffodil/platform-types-magento/auto';
import { DaffProduct } from '@daffodil/product';
import {
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS,
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PREVIEW_FRAGMENTS,
  DaffMagentoProductsTransformer,
  MagentoProductPreview,
  MAGENTO_PRODUCT_CONFIG_TOKEN,
} from '@daffodil/product/driver/magento/2.4.7';

import { magentoCrossSellProductsFragment } from './queries/fragments/cross-sell-products';
import { daffMagentoRankCrossSellProducts } from './transforms/rank-cross-sell-products';

/**
 * Main provider entrypoint for `@daffodil/cross-sell-products/driver/magento`.
 */
export const provideMagentoCrossSellProductsDriver = () => makeEnvironmentProviders([
  provideDaffCartMagentoExtraCartFragmentFactories(() =>
    magentoCrossSellProductsFragment([
      ...inject(DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PREVIEW_FRAGMENTS),
      ...inject(DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS),
    ]),
  ),
  provideDaffCartMagentoCartTransformFactories(() => {
    const transformer = inject(DaffMagentoProductsTransformer);
    const config = inject(MAGENTO_PRODUCT_CONFIG_TOKEN);
    return (daffCart: DaffCart, magentoCart: MagentoCart): DaffCart => {
      // the product driver does not use the types of `@daffodil/platform-types-magento` yet, so each cross-sell product is cast to the product driver's `MagentoProductPreview`
      const crossSells: Array<DaffProduct> = (magentoCart.items ?? [])
        .flatMap((item) => item?.product?.crosssell_products ?? [])
        .filter((p) => !!p)
        .map((p) => transformer.transformMagentoProduct(<MagentoProductPreview><unknown>p, config.baseMediaUrl));
      return {
        ...daffCart,
        crossSells: daffMagentoRankCrossSellProducts(crossSells),
      };
    };
  }),
]);
