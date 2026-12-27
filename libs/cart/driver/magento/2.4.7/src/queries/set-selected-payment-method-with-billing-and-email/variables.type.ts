import type {
  MagentoBillingAddressInput,
  MagentoPaymentMethodInput,
} from '@daffodil/platform-types-magento/auto';

export interface MagentoCartSetSelectedPaymentMethodWithBillingAndEmailQueryVariables {
  cartId: string;
  payment: MagentoPaymentMethodInput;
  address: MagentoBillingAddressInput;
  email: string;
}
