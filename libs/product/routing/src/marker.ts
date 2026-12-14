import { daffCreateProviderMarker } from '@daffodil/core';

/**
 * Marks that {@link provideDaffProductRouting} has been provided in an injector.
 * Providers and features that use the product routing services require it with `daffRequireProviders`.
 */
export const DAFF_PRODUCT_ROUTING_MARKER = daffCreateProviderMarker('provideDaffProductRouting()');
