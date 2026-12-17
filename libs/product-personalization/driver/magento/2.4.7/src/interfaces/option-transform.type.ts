import { DaffPersonalizationOptionBase } from '@daffodil/product-personalization';

import { MagentoCustomizableOptionBase } from '../models/public_api';

/**
 * Transforms Magento customizable options with one `__typename` into Daffodil personalization options.
 */
export interface MagentoProductPersonalizationOptionTransform<
  T extends MagentoCustomizableOptionBase = MagentoCustomizableOptionBase,
  V extends DaffPersonalizationOptionBase = DaffPersonalizationOptionBase,
> {
  /**
   * The `__typename` of the Magento options that this transform handles.
   */
  typename: T['__typename'];
  transform: (option: T) => V;
}
