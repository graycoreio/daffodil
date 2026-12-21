import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import { ResolveEnd } from '@angular/router';

import { provideDaffMetaRouterUpdates } from '@daffodil/seo/router';

import {
  daffioGetOgImageMeta,
  daffioGetOgTitleMeta,
} from './meta';
import { daffioGetRouteDoc } from './route-doc';

/**
 * Sets the Open Graph image and title of every page once its route has resolved.
 * Docs get their own generated image. Every other page gets the default image.
 * It needs `daffSeoRouterMetaProvider` to be provided as well.
 *
 * @param siteUrl the origin that the site is served from, without a trailing slash.
 */
export const provideDaffioOpenGraph = (siteUrl: string): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffMetaRouterUpdates<ResolveEnd>(
    {
      event: ResolveEnd,
      getData: (event) => daffioGetOgImageMeta(siteUrl, daffioGetRouteDoc(event.state.root)),
    },
    {
      event: ResolveEnd,
      getData: (event) => daffioGetOgTitleMeta(daffioGetRouteDoc(event.state.root)),
    },
  ),
]);
