import { gql } from 'apollo-angular';

import { magentoMoneyFragment } from '@daffodil/driver/magento';

export const magentoCustomerOrderStoreCreditTotalFragment = gql`
  fragment magentoCustomerOrderStoreCreditTotal on CustomerOrder {
    total {
      # eslint-disable-next-line daff-packages/graphql-known-fields -- Adobe Commerce store credit
      total_store_credit {
        ...moneyFragment
      }
    }
  }
  ${magentoMoneyFragment}
`;
