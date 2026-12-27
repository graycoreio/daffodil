import type {
  MagentoSetBillingAddressOnCartOutput,
  MagentoSetGuestEmailOnCartOutput,
} from '@daffodil/platform-types-magento/auto';

export interface MagentoUpdateBillingAddressWithEmailResponse {
  setBillingAddressOnCart: MagentoSetBillingAddressOnCartOutput;
  setGuestEmailOnCart: MagentoSetGuestEmailOnCartOutput;
}
