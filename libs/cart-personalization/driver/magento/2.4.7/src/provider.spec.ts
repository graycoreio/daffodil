import { TestBed } from '@angular/core/testing';

import {
  DAFF_CART_MAGENTO_CART_ITEM_TRANSFORMS,
  DAFF_CART_MAGENTO_EXTRA_CART_FRAGMENTS,
  MAGENTO_CART_ITEM_INPUT_TRANSFORMS,
} from '@daffodil/cart/driver/magento/2.4.7';

import { magentoCartPersonalizationFragment } from './fragments/public_api';
import { provideDaffCartPersonalizationMagentoDriver } from './provider';
import { magentoCartPersonalizationCartItemTransform } from './transforms/public_api';

describe('@daffodil/cart-personalization/driver/magento | provideDaffCartPersonalizationMagentoDriver', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideDaffCartPersonalizationMagentoDriver(),
      ],
    });
  });

  it('should provide the cart fragment', () => {
    expect(TestBed.inject(DAFF_CART_MAGENTO_EXTRA_CART_FRAGMENTS)).toContain(magentoCartPersonalizationFragment);
  });

  it('should provide the cart item transform', () => {
    expect(TestBed.inject(DAFF_CART_MAGENTO_CART_ITEM_TRANSFORMS)).toContain(magentoCartPersonalizationCartItemTransform);
  });

  it('should provide one cart item input transform', () => {
    expect(TestBed.inject(MAGENTO_CART_ITEM_INPUT_TRANSFORMS).length).toEqual(1);
  });
});
