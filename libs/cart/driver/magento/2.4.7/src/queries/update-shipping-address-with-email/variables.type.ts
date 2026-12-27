import type { MagentoShippingAddressInput } from '@daffodil/platform-types-magento/auto';

export interface MagentoCartUpdateShippingAddressWithEmailQueryVariables {
  cartId: string;
  email: string;
  address: MagentoShippingAddressInput;
}
