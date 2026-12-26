import { gql } from 'apollo-angular';

const fields = ['uid', 'sku'].join('\n');

export const productFragment = gql`
  fragment product on ProductInterface {
    ${fields}
  }
`;
