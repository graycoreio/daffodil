import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import {
  provideDaffCartAddressDriver,
  provideDaffCartBillingAddressDriver,
  provideDaffCartDriver,
  provideDaffCartPaymentDriver,
  provideDaffCartShippingAddressDriver,
} from '@daffodil/cart/driver';
import {
  MagentoCartDriverFeature,
  makeMagentoCartDriverFeature,
} from '@daffodil/cart/driver/magento/2.4.7';
import { daffProviderFeatureProviders } from '@daffodil/core';

import { DaffMagentoCartCustomerAddressService } from './cart-address.service';
import { DaffMagentoCartCustomerBillingAddressService } from './cart-billing-address.service';
import { DaffMagentoCartCustomerShippingAddressService } from './cart-shipping-address.service';
import { DaffMagentoCartCustomerService } from './cart.service';
import { DaffMagentoCartCustomerPaymentService } from './payment.service';

/**
 * Provides the Magento customer cart implementations of the `@daffodil/cart/driver` interfaces.
 * A feature for {@link provideDaffCartMagentoDriver}. It overrides some of the cart driver tokens, which passing it to the driver guarantees.
 *
 * @example Providing the cart driver with this feature
 * ```ts
 * import { provideDaffCartMagentoDriver } from '@daffodil/cart/driver/magento/2.4.7';
 * import { withMagentoCartCustomer } from '@daffodil/cart-customer/driver/magento/2.4.7';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffCartMagentoDriver(withMagentoCartCustomer()),
 *   ],
 * };
 * ```
 */
export const withMagentoCartCustomer = (): MagentoCartDriverFeature => makeMagentoCartDriverFeature([
  provideDaffCartDriver(DaffMagentoCartCustomerService),
  provideDaffCartAddressDriver(DaffMagentoCartCustomerAddressService),
  provideDaffCartBillingAddressDriver(DaffMagentoCartCustomerBillingAddressService),
  provideDaffCartShippingAddressDriver(DaffMagentoCartCustomerShippingAddressService),
  provideDaffCartPaymentDriver(DaffMagentoCartCustomerPaymentService),
]);

/**
 * Provides the Magento customer cart implementations of the `@daffodil/cart/driver` interfaces.
 * These override some of the cart driver tokens, so this must be provided after `provideDaffCartMagentoDriver`.
 *
 * @deprecated in favor of {@link withMagentoCartCustomer}, passed to {@link provideDaffCartMagentoDriver}: `provideDaffCartMagentoDriver(withMagentoCartCustomer())`.
 */
export const provideDaffCartCustomerMagentoDriver = (): EnvironmentProviders => makeEnvironmentProviders(daffProviderFeatureProviders([withMagentoCartCustomer()]));
