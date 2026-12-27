import type { MagentoBillingAddressInput } from '@daffodil/platform-types-magento/auto';

export interface MagentoCartUpdateBillingAddressWithEmailQueryVariables {
  cartId: string;
  email: string;
  address: MagentoBillingAddressInput;
}
