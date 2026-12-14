import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import { provideEffects } from '@ngrx/effects';

import { daffRequireProviders } from '@daffodil/core';
import {
  DaffProductGetCollectionRequestFromRoute,
  provideDaffProductRouting,
  DAFF_PRODUCT_ROUTING_MARKER,
} from '@daffodil/product/routing';
import {
  DaffSearchRoutingOptionBuilder,
  DAFF_SEARCH_ROUTING_OPTIONS_BUILDERS,
  provideDaffSearchRouting,
  DaffSearchRoutingFeature,
  makeDaffSearchRoutingFeature,
} from '@daffodil/search/routing';
import { DaffSearchProductDriverOptions } from '@daffodil/search-product/driver';

import { DaffSearchProductRoutingCollectionEffects } from './effects/collection-route.effects';

/**
 * The search product routing effects and search routing options builder.
 */
const daffSearchProductRoutingProviders = () => [
  provideEffects(DaffSearchProductRoutingCollectionEffects),
  {
    provide: DAFF_SEARCH_ROUTING_OPTIONS_BUILDERS,
    useFactory: () => {
      const service = inject(DaffProductGetCollectionRequestFromRoute);
      const builder: DaffSearchRoutingOptionBuilder<DaffSearchProductDriverOptions> = route => service.getRequest(route.queryParamMap);
      return builder;
    },
    multi: true,
  },
];

/**
 * Provides the `@daffodil/search-product/routing` effects, and adds the product collection request to the search routing options.
 * A feature for {@link provideDaffSearchRouting}.
 *
 * It uses the product routing services, so it requires {@link provideDaffProductRouting} in this injector or a parent.
 *
 * @example Providing search routing with this feature
 * ```ts
 * import { provideDaffProductRouting } from '@daffodil/product/routing';
 * import { provideDaffSearchRouting } from '@daffodil/search/routing';
 * import { withDaffSearchProductRouting } from '@daffodil/search-product/routing';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffProductRouting(),
 *     provideDaffSearchRouting(withDaffSearchProductRouting()),
 *   ],
 * };
 * ```
 */
export const withDaffSearchProductRouting = (): DaffSearchRoutingFeature => makeDaffSearchRoutingFeature([
  daffRequireProviders('withDaffSearchProductRouting()', 'ancestors', DAFF_PRODUCT_ROUTING_MARKER),
  ...daffSearchProductRoutingProviders(),
]);

/**
 * Provides the `@daffodil/search-product/routing` effects and search routing options builder.
 * Includes {@link provideDaffProductRouting} and {@link provideDaffSearchRouting}.
 *
 * @deprecated in favor of {@link withDaffSearchProductRouting}, passed to {@link provideDaffSearchRouting} alongside {@link provideDaffProductRouting}: `provideDaffProductRouting(), provideDaffSearchRouting(withDaffSearchProductRouting())`.
 */
export const provideDaffSearchProductRouting = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffProductRouting(),
  provideDaffSearchRouting(withDaffSearchProductRouting()),
]);
