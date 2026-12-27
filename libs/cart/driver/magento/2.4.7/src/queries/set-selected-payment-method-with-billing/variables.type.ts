import type {
  MagentoBillingAddressInput,
  MagentoPaymentMethodInput,
} from '@daffodil/platform-types-magento/auto';

export interface MagentoCartSetSelectedPaymentMethodWithBillingQueryVariables {
  cartId: string;
  payment: MagentoPaymentMethodInput;
  address: MagentoBillingAddressInput;
}
