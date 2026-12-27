import type {
  MagentoCartItemInterface,
  MagentoProductInterface,
} from '@daffodil/platform-types-magento/auto';
import { MagentoProductPreview } from '@daffodil/product/driver/magento/2.4.7';

/**
 * A cart item whose product includes a list of cross-sell products.
 */
export interface MagentoCartItemWithCrossSell extends Omit<MagentoCartItemInterface, 'product'> {
  product: Omit<MagentoProductInterface, 'crosssell_products'> & {
    crosssell_products: Array<MagentoProductPreview>;
  };
}
