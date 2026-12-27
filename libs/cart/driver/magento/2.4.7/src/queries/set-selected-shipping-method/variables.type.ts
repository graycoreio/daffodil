import type { MagentoShippingMethodInput } from '@daffodil/platform-types-magento/auto';

export interface MagentoCartSetSelectedShippingMethodQueryVariables {
  cartId: string;
  method: MagentoShippingMethodInput;
}
