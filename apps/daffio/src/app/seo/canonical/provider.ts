import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import { ResolveEnd } from '@angular/router';

import {
  daffSeoRouterCanonicalProvider,
  provideDaffCanonicalUrlRouterUpdates,
} from '@daffodil/seo/router';

import { daffioGetCanonicalUrl } from './url';

/**
 * Points the canonical link of every page at the page's own URL on the site,
 * so search engines treat URLs that differ only by query string or fragment as one page.
 *
 * @param siteUrl the origin that the site is served from, without a trailing slash.
 */
export const provideDaffioCanonical = (siteUrl: string): EnvironmentProviders => makeEnvironmentProviders([
  daffSeoRouterCanonicalProvider(),
  provideDaffCanonicalUrlRouterUpdates<ResolveEnd>({
    event: ResolveEnd,
    getData: (event) => daffioGetCanonicalUrl(siteUrl, event.urlAfterRedirects),
  }),
]);
