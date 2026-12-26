import { gql } from 'apollo-angular';

export const productFragment = gql`
  fragment product on ProductInterface {
    uid
    sku
  }
`;
