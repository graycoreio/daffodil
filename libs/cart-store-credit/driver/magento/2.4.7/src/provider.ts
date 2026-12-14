import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import {
  provideDaffCartMagentoCartTransforms,
  provideDaffCartMagentoExtraCartFragments,
  MagentoCartDriverFeature,
  makeMagentoCartDriverFeature,
} from '@daffodil/cart/driver/magento/2.4.7';
import { provideDaffCartStoreCreditDriver } from '@daffodil/cart-store-credit/driver';
import { daffProviderFeatureProviders } from '@daffodil/core';

import { magentoCartStoreCreditFragment } from './queries/public_api';
import { DaffCartStoreCreditMagentoService } from './store-credit.service';
import { magentoCartWithStoreCreditTransform } from './transforms/public_api';

/**
 * Provides the Magento implementation of the `@daffodil/cart-store-credit/driver` interface, and the store credit cart fragments and transforms.
 * A feature for {@link provideDaffCartMagentoDriver}.
 *
 * @example Providing the cart driver with this feature
 * ```ts
 * import { provideDaffCartMagentoDriver } from '@daffodil/cart/driver/magento/2.4.7';
 * import { withMagentoCartStoreCredit } from '@daffodil/cart-store-credit/driver/magento/2.4.7';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffCartMagentoDriver(withMagentoCartStoreCredit()),
 *   ],
 * };
 * ```
 */
export const withMagentoCartStoreCredit = (): MagentoCartDriverFeature => makeMagentoCartDriverFeature([
  provideDaffCartStoreCreditDriver(DaffCartStoreCreditMagentoService),
  provideDaffCartMagentoExtraCartFragments(magentoCartStoreCreditFragment),
  provideDaffCartMagentoCartTransforms(
    magentoCartWithStoreCreditTransform,
  ),
]);

/**
 * Provides the Magento implementation of the `@daffodil/cart-store-credit/driver` interface and the store credit cart fragments and transforms for `@daffodil/cart/driver/magento`.
 *
 * @deprecated in favor of {@link withMagentoCartStoreCredit}, passed to {@link provideDaffCartMagentoDriver}: `provideDaffCartMagentoDriver(withMagentoCartStoreCredit())`.
 */
export const provideDaffCartStoreCreditMagentoDriver = (): EnvironmentProviders => makeEnvironmentProviders(daffProviderFeatureProviders([withMagentoCartStoreCredit()]));
