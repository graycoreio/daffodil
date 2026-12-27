import type { MagentoBillingAddressInput } from '@daffodil/platform-types-magento/auto';

export interface MagentoCartUpdateBillingAddressQueryVariables {
  cartId: string;
  address: MagentoBillingAddressInput;
}
