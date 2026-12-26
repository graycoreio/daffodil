import { gql } from 'apollo-angular';


export const orderAddressFragment = gql`
  fragment orderAddress on OrderAddress {
    city
    company
    country_code
    fax
    firstname
    middlename
    lastname
    postcode
    prefix
    region_id
    # eslint-disable-next-line daff-packages/graphql-known-fields -- graycore/magento2-guest-orders-graphql
    region_code
    street
    suffix
    telephone
  }
`;
