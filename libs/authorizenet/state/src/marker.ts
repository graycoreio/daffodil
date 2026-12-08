import { daffCreateProviderMarker } from '@daffodil/core';

/**
 * Marks that {@link provideDaffAuthorizeNetState} has been provided in an injector.
 * Features that add to the Authorize.Net state require it with `daffRequireProviders`
 * rather than providing it again.
 */
export const DAFF_AUTHORIZENET_STATE_MARKER = daffCreateProviderMarker('provideDaffAuthorizeNetState()');
