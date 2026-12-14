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

import { MagentoProductWithRelated } from './models/product-with-related.interface';
import { magentoRelatedProductsFragment } from './queries/fragments/related-products';
import { DaffMagentoRelatedProductsTransformers } from './transforms/product-response.service';

/**
 * Provides the related products fragment and transformer.
 * A feature for {@link provideDaffProductMagentoDriver}.
 *
 * @example Providing the product driver with this feature
 * ```ts
 * import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/2.4.7';
 * import { withMagentoRelatedProducts } from '@daffodil/related-products/driver/magento/2.4.7';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductMagentoDriver(withMagentoRelatedProducts()),
 *   ],
 * };
 * ```
 */
export const withMagentoRelatedProducts = (): MagentoProductDriverFeature => makeMagentoProductDriverFeature([
  {
    provide: DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PAGE_FRAGMENTS,
    multi: true,
    useFactory() {
      return magentoRelatedProductsFragment(inject(DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PREVIEW_FRAGMENTS));
    },
  },
  {
    provide: DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_RESPONSE_TRANSFORMS,
    multi: true,
    useFactory() {
      const transformerService = inject(DaffMagentoRelatedProductsTransformers);
      return (
        daffProductResponse: DaffProductDriverResponse,
        magentoProduct: MagentoProductWithRelated,
        mediaUrl: string,
      ) =>
        magentoProduct.related_products
          ? transformerService.transformMagentoRelatedProducts(daffProductResponse, magentoProduct, mediaUrl)
          : daffProductResponse;
    },
  },
]);

/**
 * Provides the {@link magentoRelatedProductsFragment} and {@link DaffMagentoRelatedProductsTransformers}.
 *
 * @deprecated in favor of {@link withMagentoRelatedProducts}, passed to {@link provideDaffProductMagentoDriver}: `provideDaffProductMagentoDriver(withMagentoRelatedProducts())`.
 */
export const provideDaffRelatedProductsMagentoDriver = (): EnvironmentProviders => makeEnvironmentProviders(daffProviderFeatureProviders([withMagentoRelatedProducts()]));
