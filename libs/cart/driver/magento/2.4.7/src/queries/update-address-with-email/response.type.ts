import type {
  MagentoSetBillingAddressOnCartOutput,
  MagentoSetGuestEmailOnCartOutput,
  MagentoSetShippingAddressesOnCartOutput,
} from '@daffodil/platform-types-magento/auto';

export interface MagentoUpdateAddressWithEmailResponse {
  setBillingAddressOnCart: MagentoSetBillingAddressOnCartOutput;
  setShippingAddressesOnCart: MagentoSetShippingAddressesOnCartOutput;
  setGuestEmailOnCart: MagentoSetGuestEmailOnCartOutput;
}
