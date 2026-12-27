import type {
  MagentoSetBillingAddressOnCartOutput,
  MagentoSetShippingAddressesOnCartOutput,
} from '@daffodil/platform-types-magento/auto';

export interface MagentoUpdateAddressResponse {
  setBillingAddressOnCart: MagentoSetBillingAddressOnCartOutput;
  setShippingAddressesOnCart: MagentoSetShippingAddressesOnCartOutput;
}
