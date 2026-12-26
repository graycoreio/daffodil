import { gql } from 'apollo-angular';

export const deleteTokenBaseCard = gql`
  mutation MagentoDeleteCustomerPayment($id: String!) {
    # eslint-disable-next-line daff-packages/graphql-known-fields -- ParadoxLabs Authorize.net CIM
    deleteTokenBaseCard(hash: $id)
  }
`;
