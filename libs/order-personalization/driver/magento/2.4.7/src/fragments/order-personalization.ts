import { gql } from 'apollo-angular';

/**
 * Fetches both lists of item options for guest orders.
 * The base order item fragment only fetches `selected_options`.
 */
export const magentoGuestOrderPersonalizationFragment = gql`
  fragment magentoGuestOrderPersonalization on GraycoreGuestOrder {
    items {
      product_type
      selected_options {
        label
        value
      }
      entered_options {
        label
        value
      }
    }
  }
`;

/**
 * Fetches both lists of item options for customer orders.
 * The base order item fragment only fetches `selected_options`.
 */
export const magentoCustomerOrderPersonalizationFragment = gql`
  fragment magentoCustomerOrderPersonalization on CustomerOrder {
    items {
      product_type
      selected_options {
        label
        value
      }
      entered_options {
        label
        value
      }
    }
  }
`;
