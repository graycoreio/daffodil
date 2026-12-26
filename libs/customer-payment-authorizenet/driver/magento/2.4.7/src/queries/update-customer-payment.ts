import { gql } from 'apollo-angular';

import { magentoTokenBaseCardFragment } from './fragments/public_api';

export const updateTokenBaseCard = gql`
  mutation MagentoUpdateCustomerPayment($input: TokenBaseCardUpdateInput!) {
    # eslint-disable-next-line daff-packages/graphql-known-fields -- ParadoxLabs Authorize.net CIM
    updateTokenBaseCard(input: $input) {
      ...magentoTokenBaseCard
    }
  }
  ${magentoTokenBaseCardFragment}
`;
