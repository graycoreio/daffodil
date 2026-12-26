import { gql } from 'apollo-angular';
import { DocumentNode } from 'graphql';

import {
  daffBuildFragmentNameSpread,
  daffBuildFragmentDefinition,
} from '@daffodil/core/graphql';

import { orderFragment } from './fragments/public_api';

export const getGuestOrders = (extraOrderFragments: DocumentNode[] = []) => gql`
  query MagentoGetGuestOrders($cartId: String!) {
    # eslint-disable-next-line daff-packages/graphql-known-fields -- graycore/magento2-guest-orders-graphql
    graycoreGuestOrders(cartId: $cartId) {
      items {
        ...order
        ${daffBuildFragmentNameSpread(...extraOrderFragments)}
      }
    }
  }
  ${orderFragment}
  ${daffBuildFragmentDefinition(...extraOrderFragments)}
`;
