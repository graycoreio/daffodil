import type {
  MagentoSetBillingAddressOnCartOutput,
  MagentoSetPaymentMethodOnCartOutput,
} from '@daffodil/platform-types-magento/auto';

export interface MagentoSetSelectedPaymentMethodWithBillingResponse {
  setBillingAddressOnCart: MagentoSetBillingAddressOnCartOutput;
  setPaymentMethodOnCart: MagentoSetPaymentMethodOnCartOutput;
}
