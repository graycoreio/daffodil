import { gql } from 'apollo-angular';


export const cartAddressFragment = gql`
  fragment cartAddress on CartAddressInterface {
    # eslint-disable-next-line daff-packages/graphql-known-fields -- graycore/magento2-quote-graphql-aux
    customer_address_id
    city
    country {
      code
      label
    }
    firstname
    lastname
    postcode
    region {
      code
      region_id
    }
    street
    telephone
    company
  }
`;
