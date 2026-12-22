import {
  MagentoDiscount,
  MagentoMoney,
} from '@daffodil/driver/magento/2.4.7/types';

export interface MagentoOrderTotal {
  __typename?: string;
  discounts: MagentoDiscount[];
  grand_total: MagentoMoney;
  subtotal: MagentoMoney;
  total_shipping: MagentoMoney;
  total_tax: MagentoMoney;
}
