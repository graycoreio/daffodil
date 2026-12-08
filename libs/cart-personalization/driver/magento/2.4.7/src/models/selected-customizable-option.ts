import { MagentoCartItem } from '@daffodil/cart/driver/magento/2.4.7';

export enum MagentoCartItemSelectedOptionPriceType {
  Fixed = 'FIXED',
  Percent = 'PERCENT',
  Dynamic = 'DYNAMIC',
}

/**
 * The value of a customizable option that the shopper chose or entered for a cart item.
 */
export interface MagentoSelectedCustomizableOptionValue {
  customizable_option_value_uid: string;
  label: string;
  value: string;
  price: {
    type: MagentoCartItemSelectedOptionPriceType;
    units: string;
    value: number;
  };
}

/**
 * A customizable option that the shopper chose or entered for a cart item.
 */
export interface MagentoSelectedCustomizableOption {
  customizable_option_uid: string;
  label: string;
  /**
   * Magento's option type, such as `field`, `area`, `drop_down`, `radio`, `checkbox`, `multiple`, `date`, `date_time`, `time`, or `file`.
   */
  type: string;
  is_required: boolean;
  sort_order: number;
  values: Array<MagentoSelectedCustomizableOptionValue>;
}

/**
 * A Magento cart item with its customizable options.
 */
export interface MagentoPersonalizedCartItem extends MagentoCartItem {
  customizable_options?: Array<MagentoSelectedCustomizableOption>;
}
