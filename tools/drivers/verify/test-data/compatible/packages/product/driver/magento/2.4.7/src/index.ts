import type { MagentoProduct } from '@daffodil/platform-types-magento/auto';

export const sku = (product: MagentoProduct): string => product.sku;
