import type { MagentoPaymentMethodInput } from '@daffodil/platform-types-magento/auto';

export interface MagentoCartSetSelectedPaymentMethodQueryVariables {
  cartId: string;
  payment: MagentoPaymentMethodInput;
}
