import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import {
  provideDaffCustomerOrderMagentoExtraOrderFragments,
  provideDaffCustomerOrderMagentoExtraOrderTransforms,
} from '@daffodil/customer-order/driver/magento/2.4.6';
import {
  provideDaffOrderMagentoExtraFragments,
  provideMagentoOrderExtraTransforms,
} from '@daffodil/order/driver/magento/2.4.1';

import {
  magentoCustomerOrderPersonalizationFragment,
  magentoGuestOrderPersonalizationFragment,
} from './fragments/public_api';
import { magentoOrderPersonalizationTransformOrder } from './transforms/public_api';

/**
 * Adds item personalization to the Magento guest order driver.
 *
 * Provide this after `provideDaffOrderMagentoDriver`.
 */
export const provideDaffOrderPersonalizationMagentoDriver = (): EnvironmentProviders => makeEnvironmentProviders([
  ...provideDaffOrderMagentoExtraFragments(magentoGuestOrderPersonalizationFragment),
  ...provideMagentoOrderExtraTransforms(magentoOrderPersonalizationTransformOrder),
]);

/**
 * Adds item personalization to the Magento customer order driver of `@daffodil/customer-order`.
 *
 * Provide this after `provideDaffCustomerOrderMagentoDriver`.
 * Also provide {@link provideDaffOrderPersonalizationMagentoDriver}, because the customer order driver
 * uses the guest order driver for guests.
 */
export const provideDaffCustomerOrderPersonalizationMagentoDriver = (): EnvironmentProviders => makeEnvironmentProviders([
  ...provideDaffCustomerOrderMagentoExtraOrderFragments(magentoCustomerOrderPersonalizationFragment),
  ...provideDaffCustomerOrderMagentoExtraOrderTransforms((daffOrder, magentoOrder) => magentoOrderPersonalizationTransformOrder(daffOrder, magentoOrder)),
]);
