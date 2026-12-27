import type { MagentoCartAddressInput } from '@daffodil/platform-types-magento/auto';

export interface MagentoCartUpdateAddressQueryVariables {
  cartId: string;
  address?: MagentoCartAddressInput;
  addressId?: number;
}
