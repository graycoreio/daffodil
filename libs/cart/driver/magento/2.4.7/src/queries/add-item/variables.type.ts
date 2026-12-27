import type { MagentoCartItemInput } from '@daffodil/platform-types-magento/auto';

export interface MagentoCartAddItemQueryVariables {
  cartId: string;
  input: MagentoCartItemInput;
}
