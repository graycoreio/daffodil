import { daffCreateProviderMarker } from '@daffodil/core';

/**
 * Marks that {@link withDaffSearchPage} has been provided in an injector.
 * Features that build on the search page state require it with `daffRequireProviders`.
 */
export const DAFF_SEARCH_PAGE_STATE_MARKER = daffCreateProviderMarker('provideDaffSearchState(withDaffSearchPage())');
