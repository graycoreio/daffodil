import { TestBed } from '@angular/core/testing';

import {
  DAFF_CUSTOMER_ORDER_MAGENTO_EXTRA_ORDER_FRAGMENTS,
  DAFF_CUSTOMER_ORDER_MAGENTO_EXTRA_ORDER_TRANSFORMS,
} from '@daffodil/customer-order/driver/magento/2.4.6';
import {
  DaffMagentoExtraOrderFragments,
  MAGENTO_ORDER_EXTRA_TRANSFORMS,
} from '@daffodil/order/driver/magento/2.4.1';

import {
  magentoCustomerOrderPersonalizationFragment,
  magentoGuestOrderPersonalizationFragment,
} from './fragments/public_api';
import {
  provideDaffCustomerOrderPersonalizationMagentoDriver,
  provideDaffOrderPersonalizationMagentoDriver,
} from './provider';
import { magentoOrderPersonalizationTransformOrder } from './transforms/public_api';

describe('@daffodil/order-personalization/driver/magento | providers', () => {
  it('should add the guest order fragment and transform', () => {
    TestBed.configureTestingModule({
      providers: [provideDaffOrderPersonalizationMagentoDriver()],
    });

    expect(TestBed.inject(DaffMagentoExtraOrderFragments)).toContain(magentoGuestOrderPersonalizationFragment);
    expect(TestBed.inject(MAGENTO_ORDER_EXTRA_TRANSFORMS)).toContain(magentoOrderPersonalizationTransformOrder);
  });

  it('should add the customer order fragment and transform', () => {
    TestBed.configureTestingModule({
      providers: [provideDaffCustomerOrderPersonalizationMagentoDriver()],
    });

    expect(TestBed.inject(DAFF_CUSTOMER_ORDER_MAGENTO_EXTRA_ORDER_FRAGMENTS)).toContain(magentoCustomerOrderPersonalizationFragment);
    expect(TestBed.inject(DAFF_CUSTOMER_ORDER_MAGENTO_EXTRA_ORDER_TRANSFORMS).length).toEqual(1);
  });
});
