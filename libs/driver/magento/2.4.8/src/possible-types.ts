import { DaffMagentoPossibleTypes } from '@daffodil/driver/magento';

import introspection from './introspection.json';

/**
 * The possible types of the interfaces and unions of Magento's GraphQL schema, from Magento 2.4.8 on.
 */
export const MAGENTO_POSSIBLE_TYPES: DaffMagentoPossibleTypes = introspection;
