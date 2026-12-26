import {
  MagentoMoney,
  MagentoDiscount,
} from '@daffodil/driver/magento';
import { MagentoProductStockStatusEnum } from '@daffodil/product/driver/magento/2.4.7';

export enum MagentoCartItemTypeEnum {
  Simple = 'SimpleCartItem',
  Bundle = 'BundleCartItem',
  Configurable = 'ConfigurableCartItem'
}

export interface MagentoCartItemProduct {
  __typename: string;
  id: number;
  name: string;
  sku: string;
  url_key: string;
  url_suffix: string;
  thumbnail: {
    __typename: string;
    label: string;
    url: string;
  };
  stock_status: MagentoProductStockStatusEnum;
}

/**
 * The kinds of errors that Magento reports on a cart item.
 */
export enum MagentoCartItemErrorType {
  ITEM_QTY = 'ITEM_QTY',
  ITEM_INCREMENTS = 'ITEM_INCREMENTS',
  UNDEFINED = 'UNDEFINED',
}

/**
 * An error that Magento reports on a cart item.
 */
export interface MagentoCartItemError {
  __typename?: 'CartItemError';
  code: MagentoCartItemErrorType;
  message: string;
}

/**
 * An object for defining what the cart service requests and retrieves from a magento backend.
 */
export interface MagentoCartItem {
  __typename: MagentoCartItemTypeEnum;
  id: string;
  prices: {
    price: MagentoMoney;
    row_total: MagentoMoney;
    discounts?: MagentoDiscount[];
  };
  product: MagentoCartItemProduct;
  quantity: number;
  /**
   * The errors that Magento found on the item.
   * These cover the selected options of a composite item,
   * which the stock status of the product does not.
   */
  errors?: MagentoCartItemError[];
}

/**
 * An interface for magento bundled cart items.
 */
export interface MagentoBundleCartItem extends MagentoCartItem {
  bundle_options: {
    id: number;
    label: string;
    type: string;
    values: {
      id: number;
      label: string;
      price: number;
      quantity: number;
    }[];
  }[];
}

/**
 * An interface for magento configurable cart items.
 */
export interface MagentoConfigurableCartItem extends MagentoCartItem {
  configurable_options: {
    configurable_product_option_uid: string;
    configurable_product_option_value_uid: string;
    option_label: string;
    value_label: string;
  }[];
}
