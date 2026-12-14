import {
  EnvironmentProviders,
  makeEnvironmentProviders,
  inject,
} from '@angular/core';

import { daffProviderFeatureProviders } from '@daffodil/core';
import { DaffProductDriverResponse } from '@daffodil/product/driver';
import {
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PAGE_FRAGMENTS,
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PREVIEW_FRAGMENTS,
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_RESPONSE_TRANSFORMS,
  MagentoProductDriverFeature,
  makeMagentoProductDriverFeature,
} from '@daffodil/product/driver/magento/2.4.7';

import { MagentoProductWithUpsell } from './models/product-with-upsell.interface';
import { magentoUpsellProductsFragment } from './queries/fragments/upsell-products';
import { DaffMagentoUpsellProductsTransformers } from './transforms/product-response.service';

/**
 * Provides the upsell products fragment and transformer.
 * A feature for {@link provideDaffProductMagentoDriver}.
 *
 * @example Providing the product driver with this feature
 * ```ts
 * import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/2.4.7';
 * import { withMagentoUpsellProducts } from '@daffodil/upsell-products/driver/magento/2.4.7';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductMagentoDriver(withMagentoUpsellProducts()),
 *   ],
 * };
 * ```
 */
export const withMagentoUpsellProducts = (): MagentoProductDriverFeature => makeMagentoProductDriverFeature([
  {
    provide: DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PAGE_FRAGMENTS,
    multi: true,
    useFactory() {
      return magentoUpsellProductsFragment(inject(DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PREVIEW_FRAGMENTS));
    },
  },
  {
    provide: DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_RESPONSE_TRANSFORMS,
    multi: true,
    useFactory() {
      const transformerService = inject(DaffMagentoUpsellProductsTransformers);
      return (
        daffProductResponse: DaffProductDriverResponse,
        magentoProduct: MagentoProductWithUpsell,
        mediaUrl: string,
      ) =>
        magentoProduct.upsell_products
          ? transformerService.transformMagentoUpsellProducts(daffProductResponse, magentoProduct, mediaUrl)
          : daffProductResponse;
    },
  },
]);

/**
 * Provides the {@link magentoUpsellProductsFragment} and {@link DaffMagentoUpsellProductsTransformers}.
 *
 * @deprecated in favor of {@link withMagentoUpsellProducts}, passed to {@link provideDaffProductMagentoDriver}: `provideDaffProductMagentoDriver(withMagentoUpsellProducts())`.
 */
export const provideDaffUpsellProductsMagentoDriver = (): EnvironmentProviders => makeEnvironmentProviders(daffProviderFeatureProviders([withMagentoUpsellProducts()]));
