import { daffCreateProviderMarker } from '@daffodil/core';

/**
 * Marks that {@link withDaffProductComposite} has been provided in an injector.
 * Providers that depend on the composite product state require it with `daffRequireProviders`
 * rather than providing it again.
 */
export const DAFF_PRODUCT_COMPOSITE_STATE_MARKER = daffCreateProviderMarker('provideDaffProductState(withDaffProductComposite())');
