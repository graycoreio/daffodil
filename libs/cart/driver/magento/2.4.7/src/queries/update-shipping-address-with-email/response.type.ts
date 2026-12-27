import type {
  MagentoSetGuestEmailOnCartOutput,
  MagentoSetShippingAddressesOnCartOutput,
} from '@daffodil/platform-types-magento/auto';

export interface MagentoUpdateShippingAddressWithEmailResponse {
  setShippingAddressesOnCart: MagentoSetShippingAddressesOnCartOutput;
  setGuestEmailOnCart: MagentoSetGuestEmailOnCartOutput;
}
