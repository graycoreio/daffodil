import { gql } from 'apollo-angular';

import { productFragment } from './product-fragment';

export const getProduct = gql`
  query GetProduct {
    products {
      items {
        ...product
      }
    }
    reviews {
      items {
        sku
      }
    }
  }
  ${productFragment}
`;
