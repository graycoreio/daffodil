import { gql } from 'apollo-angular';

import { magentoMoneyFragment } from '@daffodil/driver/magento';

export const magentoCustomerStoreCreditFragment = gql`
  # eslint-disable-next-line daff-packages/graphql-known-fields -- Adobe Commerce store credit
  fragment magentoCustomerStoreCredit on CustomerStoreCredit {
    current_balance {
      ...moneyFragment
    }
    enabled
  }
  ${magentoMoneyFragment}
`;
