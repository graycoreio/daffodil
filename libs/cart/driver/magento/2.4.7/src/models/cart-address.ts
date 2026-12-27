import type {
  MagentoCartAddressInterface,
  Maybe,
} from '@daffodil/platform-types-magento/auto';

/**
 * A cart address as the driver reads it.
 * It adds the fields that Magento's schema doesn't have for a cart address.
 */
export type MagentoCartAddress<T extends MagentoCartAddressInterface = MagentoCartAddressInterface> = T & {
  /**
   * The ID of the customer address that the cart address was made from.
   * `graycore/magento2-quote-graphql-aux` adds this field to Magento's schema.
   */
  customer_address_id?: Maybe<number>;
  /**
   * The email of the cart. The driver copies it from the cart onto the address.
   */
  email?: Maybe<string>;
};
