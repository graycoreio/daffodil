import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import { ResolveEnd } from '@angular/router';

import { provideDaffMetaRouterUpdates } from '@daffodil/seo/router';

import {
  daffioGetDescriptionMeta,
  daffioGetOgDescriptionMeta,
  daffioGetRouteDescription,
} from './description';

/**
 * Sets the description of every page that has one once its route has resolved, for search engines and link previews.
 * It needs `daffSeoRouterMetaProvider` to be provided as well.
 */
export const provideDaffioDescription = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffMetaRouterUpdates<ResolveEnd>(
    {
      event: ResolveEnd,
      getData: (event) => daffioGetDescriptionMeta(daffioGetRouteDescription(event.state.root)),
    },
    {
      event: ResolveEnd,
      getData: (event) => daffioGetOgDescriptionMeta(daffioGetRouteDescription(event.state.root)),
    },
  ),
]);
