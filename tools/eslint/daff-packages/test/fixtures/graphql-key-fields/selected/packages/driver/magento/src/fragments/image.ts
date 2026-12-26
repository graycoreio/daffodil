import { gql } from 'apollo-angular';

export const imageFragment = gql`
  fragment image on ProductImage {
    url
  }
`;
