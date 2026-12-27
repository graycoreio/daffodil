import { MagentoMoney } from '@daffodil/driver/magento';
import type { MagentoCart } from '@daffodil/platform-types-magento/auto';

export interface MagentoCartWithStoreCredit extends MagentoCart {
  applied_store_credit?: {
    applied_balance: MagentoMoney;
    enabled: boolean;
  };
}
