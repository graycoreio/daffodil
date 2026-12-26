import { gql } from 'apollo-angular';
import { DocumentNode } from 'graphql';

import { daffBuildFragmentNameSpread } from '@daffodil/core/graphql';
import { magentoImageFragment } from '@daffodil/driver/magento';

import { productFragment } from './product-fragment';

export const GET_PRODUCT_QUERY_NAME = 'GetProduct';

export const getProduct = (extraFragments: Array<DocumentNode> = []) => gql`
  query ${GET_PRODUCT_QUERY_NAME} {
    products {
      items {
        ...product
        image {
          ...image
        }
        ${daffBuildFragmentNameSpread(...extraFragments)}
      }
    }
  }
  ${productFragment}
  ${magentoImageFragment}
`;
