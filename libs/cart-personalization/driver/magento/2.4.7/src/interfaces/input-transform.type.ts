import { MagentoCartItemInput } from '@daffodil/cart/driver/magento/2.4.7';
import { DaffPersonalizationInputBase } from '@daffodil/product-personalization';

/**
 * Turns the personalization inputs of one type into Magento cart item input fields.
 */
export interface MagentoCartPersonalizationInputTransform<T extends DaffPersonalizationInputBase = DaffPersonalizationInputBase> {
  /**
   * The personalization type that this transform handles.
   */
  type: T['type'];
  transform: (input: T) => Pick<MagentoCartItemInput, 'selected_options' | 'entered_options'>;
}
