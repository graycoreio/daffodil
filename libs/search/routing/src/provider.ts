import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';

import { daffProviderFeatureProviders } from '@daffodil/core';

import { DaffSearchRoutingFeature } from './feature';
import {
  DAFF_SEARCH_ROUTING_OPTIONS_BUILDER,
  DAFF_SEARCH_ROUTING_OPTIONS_BUILDERS,
} from './injection-tokens/public_api';
import { DaffSearchPageResolver } from './resolvers/public_api';

/**
 * Provides the `@daffodil/search/routing` options builder and resolver.
 *
 * @param features Optional features, such as those exported by other packages as `withDaff*()`.
 */
export const provideDaffSearchRouting = (...features: Array<DaffSearchRoutingFeature>): EnvironmentProviders => makeEnvironmentProviders([
  {
    provide: DAFF_SEARCH_ROUTING_OPTIONS_BUILDER,
    useFactory: () => {
      const builders = inject(DAFF_SEARCH_ROUTING_OPTIONS_BUILDERS);
      return (route: ActivatedRouteSnapshot) =>
        Object.assign({}, ...builders.map(builder => builder(route)));
    },
  },
  DaffSearchPageResolver,
  ...daffProviderFeatureProviders(features),
]);
