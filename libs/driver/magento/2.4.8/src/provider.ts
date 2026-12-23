import {
  DaffMagentoDriverProvider,
  makeMagentoDriverProvider,
} from '@daffodil/driver/magento';

import { MAGENTO_POSSIBLE_TYPES } from './possible-types';

/**
 * Sets up the Magento Daffodil driver configuration for Magento's GraphQl API, from Magento 2.4.8 on.
 *
 * Under the hood, this creates an Apollo Client configuration.
 *
 * @param options - The driver configuration, or an injection token for it.
 * @param features - The features to enable, such as {@link withOperationCache}.
 */
export const provideMagentoDriver: DaffMagentoDriverProvider = makeMagentoDriverProvider(MAGENTO_POSSIBLE_TYPES);
