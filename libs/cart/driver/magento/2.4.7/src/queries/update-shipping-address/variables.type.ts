import type { MagentoShippingAddressInput } from '@daffodil/platform-types-magento/auto';

export interface MagentoCartUpdateShippingAddressQueryVariables {
  cartId: string;
  address: MagentoShippingAddressInput;
}
