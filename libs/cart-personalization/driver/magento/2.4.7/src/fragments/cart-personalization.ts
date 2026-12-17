import { gql } from 'apollo-angular';

export const magentoSelectedCustomizableOptionFragment = gql`
  fragment magentoSelectedCustomizableOption on SelectedCustomizableOption {
    customizable_option_uid
    label
    type
    is_required
    sort_order
    values {
      customizable_option_value_uid
      label
      value
      price {
        type
        units
        value
      }
    }
  }
`;

/**
 * Fetches the customizable options of the cart's items.
 * These are the cart item types that Magento exposes `customizable_options` on.
 * For bundle cart items, they are the bundle's own options, which only fixed price bundles can have.
 */
export const magentoCartPersonalizationFragment = gql`
  fragment magentoCartPersonalization on Cart {
    items {
      uid
      ... on SimpleCartItem {
        customizable_options {
          ...magentoSelectedCustomizableOption
        }
      }
      ... on VirtualCartItem {
        customizable_options {
          ...magentoSelectedCustomizableOption
        }
      }
      ... on ConfigurableCartItem {
        customizable_options {
          ...magentoSelectedCustomizableOption
        }
      }
      ... on DownloadableCartItem {
        customizable_options {
          ...magentoSelectedCustomizableOption
        }
      }
      ... on BundleCartItem {
        customizable_options {
          ...magentoSelectedCustomizableOption
        }
      }
    }
  }
  ${magentoSelectedCustomizableOptionFragment}
`;
