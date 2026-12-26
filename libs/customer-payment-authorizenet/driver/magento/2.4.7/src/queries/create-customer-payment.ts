import { gql } from 'apollo-angular';

import { magentoTokenBaseCardFragment } from './fragments/public_api';

export const createTokenBaseCard = gql`
  mutation MagentoCreateCustomerPayment($input: TokenBaseCardCreateInput!) {
    # eslint-disable-next-line daff-packages/graphql-known-fields -- ParadoxLabs Authorize.net CIM
    createTokenBaseCard(input: $input) {
      ...magentoTokenBaseCard
    }
  }
  ${magentoTokenBaseCardFragment}
`;
