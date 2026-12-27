import type { MagentoCart } from '@daffodil/platform-types-magento/auto';

export interface MagentoCreateCartResponse {
  createEmptyCart: MagentoCart['id'];
}
