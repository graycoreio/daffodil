import type { MagentoVersionString } from './magento/public_api.ts';
import type { SemanticVersionString } from './semantic/public_api.ts';

/**
 * A string that represents a possible driver version.
 */
export type DaffVersionString = MagentoVersionString | SemanticVersionString;
