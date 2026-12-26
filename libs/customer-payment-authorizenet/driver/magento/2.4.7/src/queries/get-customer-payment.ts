import { gql } from 'apollo-angular';

import { magentoTokenBaseCardFragment } from './fragments/public_api';

export const MAGENTO_GET_CUSTOMER_PAYMENT_QUERY_NAME = 'MagentoGetCustomerPayment';

export const getCustomerPayment = gql`
  query ${MAGENTO_GET_CUSTOMER_PAYMENT_QUERY_NAME}($id: String!) {
    # eslint-disable-next-line daff-packages/graphql-known-fields -- ParadoxLabs Authorize.net CIM
    tokenBaseCards(hash: $id) {
      ...magentoTokenBaseCard
    }
  }
  ${magentoTokenBaseCardFragment}
`;
