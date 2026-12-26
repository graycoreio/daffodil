import { gql } from 'apollo-angular';

export const getProduct = gql`
  query GetProduct {
    products {
      items {
        sku
        image {
          url
        }
      }
    }
  }
`;
