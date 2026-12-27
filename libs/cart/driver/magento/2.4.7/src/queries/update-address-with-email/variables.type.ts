import type { MagentoCartAddressInput } from '@daffodil/platform-types-magento/auto';

export interface MagentoCartUpdateAddressWithEmailQueryVariables {
  cartId: string;
  email: string;
  address?: MagentoCartAddressInput;
  addressId?: number;
}
