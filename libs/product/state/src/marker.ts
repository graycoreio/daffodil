import { daffCreateProviderMarker } from '@daffodil/core';

/**
 * Marks that {@link provideDaffProductState} has been provided in an injector.
 * Features that add to the product state from another provider require it with `daffRequireProviders`
 * rather than providing it again.
 */
export const DAFF_PRODUCT_STATE_MARKER = daffCreateProviderMarker('provideDaffProductState()');
