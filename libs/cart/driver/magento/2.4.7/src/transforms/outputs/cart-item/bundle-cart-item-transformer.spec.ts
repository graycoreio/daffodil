import { DaffCompositeCartItem } from '@daffodil/cart';
import {
  MagentoBundleCartItem,
  MagentoCartItemErrorType,
} from '@daffodil/cart/driver/magento/2.4.7';
import { MagentoBundleCartItemFactory } from '@daffodil/cart/driver/magento/2.4.7/testing';
import { MagentoProductStockStatusEnum } from '@daffodil/product/driver/magento/2.4.7';

import { transformMagentoBundleCartItem } from './bundle-cart-item-transformer';

describe('@daffodil/cart/driver/magento | transformMagentoBundleCartItem', () => {
  let stubMagentoBundleCartItem: MagentoBundleCartItem;
  let transformedCartItem: DaffCompositeCartItem;

  beforeEach(() => {
    stubMagentoBundleCartItem = new MagentoBundleCartItemFactory().create();
    transformedCartItem = transformMagentoBundleCartItem(stubMagentoBundleCartItem);
  });

  it('should return the expected composite product', () => {
    expect(transformedCartItem.options[0].id).toEqual(String(stubMagentoBundleCartItem.bundle_options[0].values[0].id));
    expect(transformedCartItem.options[0].option_label).toEqual(stubMagentoBundleCartItem.bundle_options[0].label);
    expect(transformedCartItem.options[0].value_label).toEqual(stubMagentoBundleCartItem.bundle_options[0].values[0].label);
  });

  describe('when the bundle is in stock and a selected option is out of stock', () => {
    beforeEach(() => {
      stubMagentoBundleCartItem.product.stock_status = MagentoProductStockStatusEnum.InStock;
      stubMagentoBundleCartItem.errors = [{
        code: MagentoCartItemErrorType.ITEM_QTY,
        message: 'This product is out of stock.',
      }];

      transformedCartItem = transformMagentoBundleCartItem(stubMagentoBundleCartItem);
    });

    it('should set in_stock to false', () => {
      expect(transformedCartItem.in_stock).toEqual(false);
    });
  });

  describe('when the bundle is in stock and the item has no errors', () => {
    beforeEach(() => {
      stubMagentoBundleCartItem.product.stock_status = MagentoProductStockStatusEnum.InStock;
      stubMagentoBundleCartItem.errors = [];

      transformedCartItem = transformMagentoBundleCartItem(stubMagentoBundleCartItem);
    });

    it('should set in_stock to true', () => {
      expect(transformedCartItem.in_stock).toEqual(true);
    });
  });
});
