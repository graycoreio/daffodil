import type {
  MagentoCartAddressInterface,
  Maybe,
} from '@daffodil/platform-types-magento/auto';

/**
 * A cart address with the field that `graycore/magento2-quote-graphql-aux` adds to Magento's schema.
 */
export type MagentoCartAddress<T extends MagentoCartAddressInterface = MagentoCartAddressInterface> = T & {
  /**
   * The ID of the customer address that the cart address was made from.
   */
  customer_address_id?: Maybe<number>;
};
