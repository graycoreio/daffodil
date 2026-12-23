import {
  EnvironmentProviders,
  inject,
  InjectionToken,
  makeEnvironmentProviders,
} from '@angular/core';
import {
  ApolloLink,
  InMemoryCache,
  PossibleTypesMap,
  TypePolicies,
} from '@apollo/client/core';
import { ErrorLink } from '@apollo/client/link/error';
import { provideApollo } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';

import { DAFF_APOLLO_REQUEST_HANDLERS } from '@daffodil/core/graphql';
import { provideDaffDriverHttpClientCacheService } from '@daffodil/driver';

import typePolicies from './apollo/type-policies';
import {
  DAFF_DRIVER_MAGENTO_ERROR_HANDLER,
  DAFF_DRIVER_MAGENTO_EXTRA_APOLLO_OPTIONS,
  MagentoDriverFeatureKind,
  MagentoDriverFeature,
  provideDaffDriverMagentoTransferState,
} from './features/public_api';
import { DaffDriverHttpClientCacheMagentoService } from './graphql/cache.service';
import {
  provideDaffMagentoApolloCacheableOperations,
  provideDaffMagentoCacheHeader,
} from './graphql/public_api';
export interface DaffMagentoDriverConfig extends HttpLink.Options {
  possibleTypes?: PossibleTypesMap;
  typePolicies?: TypePolicies;
}

/**
 * The result of fragment introspection on a version of Magento's GraphQL schema:
 * the object types that each interface and union of the schema can resolve to.
 */
export interface DaffMagentoPossibleTypes {
  possibleTypes: PossibleTypesMap;
}

/**
 * Sets up the Magento Daffodil driver configuration for Magento's GraphQl API.
 *
 * Under the hood, this creates an Apollo Client configuration.
 *
 * @param options - The driver configuration, or an injection token for it.
 * @param features - The features to enable, such as {@link withOperationCache}.
 */
export type DaffMagentoDriverProvider = (options: DaffMagentoDriverConfig | InjectionToken<DaffMagentoDriverConfig>, ...features: Array<MagentoDriverFeature>) => EnvironmentProviders;

/**
 * What the entry point of a version of Magento exports, such as `@daffodil/driver/magento/2.4.8`.
 * Every versioned entry point has to match this type.
 */
export interface DaffMagentoDriverVersion {
  /**
   * The possible types of the version's schema.
   */
  MAGENTO_POSSIBLE_TYPES: DaffMagentoPossibleTypes;
  /**
   * The provider of the driver, with the possible types of the version's schema.
   */
  provideMagentoDriver: DaffMagentoDriverProvider;
}

/**
 * Creates the `provideMagentoDriver` of a version of Magento.
 *
 * @param introspection - The possible types of the version's schema. The driver's configuration can override them.
 */
export const makeMagentoDriverProvider = (introspection: DaffMagentoPossibleTypes): DaffMagentoDriverProvider => (options, ...features) => {
  const providers = [
    ...features.flatMap(({ ɵproviders }) => ɵproviders),
    provideApollo(() => {
      const opts: DaffMagentoDriverConfig = {
        possibleTypes: introspection.possibleTypes,
        typePolicies,
        ...(options instanceof InjectionToken ? inject(options) : options),
      };
      return {
        ...inject(DAFF_DRIVER_MAGENTO_EXTRA_APOLLO_OPTIONS),
        link: ApolloLink.from([
          ...inject(DAFF_APOLLO_REQUEST_HANDLERS).map((handler) => new ApolloLink(handler)),
          new ErrorLink(inject(DAFF_DRIVER_MAGENTO_ERROR_HANDLER)),
          inject(HttpLink).create(opts),
        ]),
        cache: new InMemoryCache({ typePolicies: opts.typePolicies, possibleTypes: opts.possibleTypes }),
      };
    }),
    provideDaffDriverHttpClientCacheService(DaffDriverHttpClientCacheMagentoService),

    // enable caching by default
    provideDaffMagentoApolloCacheableOperations(),
    provideDaffMagentoCacheHeader(),
  ];

  if (features.find(({ ɵkind }) => ɵkind === MagentoDriverFeatureKind.TransferState)) {
    providers.push(provideDaffDriverMagentoTransferState());
  }

  return makeEnvironmentProviders(providers);
};
