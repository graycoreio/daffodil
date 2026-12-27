import type {
  MagentoSetBillingAddressOnCartOutput,
  MagentoSetGuestEmailOnCartOutput,
  MagentoSetPaymentMethodOnCartOutput,
} from '@daffodil/platform-types-magento/auto';

export interface MagentoSetSelectedPaymentMethodWithBillingAndEmailResponse {
  setPaymentMethodOnCart: MagentoSetPaymentMethodOnCartOutput;
  setBillingAddressOnCart: MagentoSetBillingAddressOnCartOutput;
  setGuestEmailOnCart: MagentoSetGuestEmailOnCartOutput;
}
