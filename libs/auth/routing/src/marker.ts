import { daffCreateProviderMarker } from '@daffodil/core';

/**
 * Marks that {@link provideDaffAuthRouting} has been provided in an injector.
 * Features that use the auth routing config require it with `daffRequireProviders`.
 */
export const DAFF_AUTH_ROUTING_MARKER = daffCreateProviderMarker('provideDaffAuthRouting()');
