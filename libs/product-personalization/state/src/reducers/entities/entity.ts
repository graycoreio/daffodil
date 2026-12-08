import { DaffProduct } from '@daffodil/product';
import { DaffPersonalizationValues } from '@daffodil/product-personalization';

/**
 * The personalization values a shopper has entered for one product.
 */
export interface DaffProductPersonalizationEntity {
  /**
   * The product ID.
   */
  id: DaffProduct['id'];
  values: DaffPersonalizationValues;
}
