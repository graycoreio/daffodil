import {
  EnvironmentProviders,
  makeEnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  daffProviderFeatureProviders,
  daffSplitConfigAndFeatures,
} from '@daffodil/core';
import { provideManyDaffMagentoCacheableOperations } from '@daffodil/driver/magento/2.4.7';
import { provideDaffProductDriver } from '@daffodil/product/driver';

import { MAGENTO_PRODUCT_CONFIG_DEFAULT } from './config/public_api';
import { MagentoProductDriverFeature } from './feature';
import {
  DaffProductMagentoDriverConfig,
  provideMagentoProductConfig,
} from './interfaces/public_api';
import { DaffMagentoProductService } from './product.service';
import { DAFF_MAGENTO_GET_ALL_PRODUCTS_QUERY_NAME } from './queries/get-all-products';
import { DAFF_MAGENTO_GET_A_PRODUCT_QUERY_NAME } from './queries/get-product';
import { DAFF_MAGENTO_GET_A_PRODUCT_BY_URL_QUERY_NAME } from './queries/get-product-by-url/query';

/**
 * Provides the Magento implementation of the `@daffodil/product/driver` interface.
 *
 * Pass an optional config first, then any features, such as {@link withMagentoProductComposite}.
 * Called without features, it returns plain providers, as it always has.
 *
 * @example Providing the product driver with features
 * ```ts
 * import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/2.4.7';
 * import { withMagentoProductComposite } from '@daffodil/product-composite/driver/magento/2.4.7';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductMagentoDriver(
 *       { baseMediaUrl: 'https://my-store.com/media/' },
 *       withMagentoProductComposite(),
 *     ),
 *   ],
 * };
 * ```
 */
export function provideDaffProductMagentoDriver(config?: DaffProductMagentoDriverConfig): Array<Provider>;
export function provideDaffProductMagentoDriver(...features: Array<MagentoProductDriverFeature>): EnvironmentProviders;
export function provideDaffProductMagentoDriver(config: DaffProductMagentoDriverConfig, ...features: Array<MagentoProductDriverFeature>): EnvironmentProviders;
export function provideDaffProductMagentoDriver(...args: Array<DaffProductMagentoDriverConfig | MagentoProductDriverFeature>): Array<Provider> | EnvironmentProviders {
  const [config = MAGENTO_PRODUCT_CONFIG_DEFAULT, features] =
    daffSplitConfigAndFeatures<DaffProductMagentoDriverConfig, MagentoProductDriverFeature>(args);
  const providers: Array<Provider> = [
    provideDaffProductDriver(DaffMagentoProductService),
    provideManyDaffMagentoCacheableOperations(
      DAFF_MAGENTO_GET_ALL_PRODUCTS_QUERY_NAME,
      DAFF_MAGENTO_GET_A_PRODUCT_QUERY_NAME,
      DAFF_MAGENTO_GET_A_PRODUCT_BY_URL_QUERY_NAME,
    ),
    provideMagentoProductConfig(config),
  ];

  return features.length
    ? makeEnvironmentProviders([...providers, ...daffProviderFeatureProviders(features)])
    : providers;
}
