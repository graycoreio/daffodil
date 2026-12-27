import type { MagentoCart } from '@daffodil/platform-types-magento/auto';

export interface MagentoGetCustomerCartResponse {
  __typename: string;
  customerCart: MagentoCart;
}
