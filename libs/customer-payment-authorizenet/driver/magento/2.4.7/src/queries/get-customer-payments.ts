import { gql } from 'apollo-angular';

import { magentoTokenBaseCardFragment } from './fragments/public_api';

export const MAGENTO_GET_CUSTOMER_PAYMENTS_QUERY_NAME = 'MagentoGetCustomerPayments';

export const getCustomerPayments = gql`
  query ${MAGENTO_GET_CUSTOMER_PAYMENTS_QUERY_NAME} {
    # eslint-disable-next-line daff-packages/graphql-known-fields -- ParadoxLabs Authorize.net CIM
    tokenBaseCards {
      ...magentoTokenBaseCard
    }
  }
  ${magentoTokenBaseCardFragment}
`;
