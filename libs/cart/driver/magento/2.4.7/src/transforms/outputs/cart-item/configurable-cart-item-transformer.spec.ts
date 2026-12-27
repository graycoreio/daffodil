import { DaffConfigurableCartItem } from '@daffodil/cart';
import { MagentoConfigurableCartItemFactory } from '@daffodil/cart/driver/magento/2.4.7/testing';
import type { MagentoConfigurableCartItem } from '@daffodil/platform-types-magento/auto';

import { transformMagentoConfigurableCartItem } from './configurable-cart-item-transformer';

describe('transformMagentoConfigurableCartItem', () => {
  let stubMagentoConfigurableCartItem: MagentoConfigurableCartItem;
  let transformedCartItem: DaffConfigurableCartItem;

  beforeEach(() => {
    stubMagentoConfigurableCartItem = new MagentoConfigurableCartItemFactory().create();
    transformedCartItem = transformMagentoConfigurableCartItem(stubMagentoConfigurableCartItem);
  });

  it('should return the expected composite product', () => {
    expect(transformedCartItem.attributes[0].attribute_label).toEqual(stubMagentoConfigurableCartItem.configurable_options[0].option_label);
    expect(transformedCartItem.attributes[0].value_label).toEqual(stubMagentoConfigurableCartItem.configurable_options[0].value_label);
  });
});
