import { daffCreateProviderMarker } from '@daffodil/core';

/**
 * Marks that {@link withDaffProductConfigurable} has been provided in an injector.
 * Providers that depend on the configurable product state require it with `daffRequireProviders`
 * rather than providing it again.
 */
export const DAFF_PRODUCT_CONFIGURABLE_STATE_MARKER = daffCreateProviderMarker('provideDaffProductState(withDaffProductConfigurable())');
