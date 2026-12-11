import { DaffCartItemInput } from '@daffodil/cart';

import { MagentoCartItemInput } from '../models/requests/cart-item';

/**
 * A transform that modifies the Magento cart item input built from a Daffodil cart item input
 * before it is sent to Magento in the add to cart mutation.
 *
 * @param magentoInput The Magento cart item input as built so far.
 * @param daffInput The Daffodil cart item input passed to the driver.
 */
export type MagentoCartItemInputTransform<T extends DaffCartItemInput = DaffCartItemInput> =
  (magentoInput: MagentoCartItemInput, daffInput: T) => MagentoCartItemInput;
