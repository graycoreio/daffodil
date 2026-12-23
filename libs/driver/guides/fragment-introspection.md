# Fragment Type Configuration

In order for Apollo to properly match fragment types, the GraphQL schema must be fetched, processed, added to the codebase, and loaded into the `ApolloClient` cache.

<!-- TODO: add link to apollo docs -->

## Fetching and processing

To help streamline the process, `@daffodil/driver` has the `generateFragmentTypes` builder. This builder fetches the schema from the specified URL and writes the processed data to the specified file. It runs [GraphQL Code Generator](https://the-guild.dev/graphql/codegen), so install `@graphql-codegen/cli` and `@graphql-codegen/fragment-matcher` as dev dependencies first.

If either `url` or `path` is empty, the builder does nothing and exits successfully. Use this to turn the builder off for environments where the schema is not available.

We recommend adding a command to your `angular.json` to generate fragment types. The following example demonstrates this for a [mage2docker backend](https://github.com/graycoreio/mage2docker).

```json
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "newProjectRoot": "",
  "projects": {
    "app": {
      ...
      "architect": {
        "generateFragmentTypes": {
          "builder": "@daffodil/driver:generateFragmentTypes",
          "options": {
            "url": "",
            "path": ""
          },
          "configurations": {
            "magento-local": {
              "url": "https://magento2.test/graphql",
              "path": "src/app/fragmentTypes.json"
            }
          }
        },
        ...
      }
    }
  },
  ...
}
```

`fragmentTypes.json` can then be generated with the single command:

```bash
NODE_TLS_REJECT_UNAUTHORIZED=0 ng run app:generateFragmentTypes -c magento-local
```

> [!WARNING]
> Using `NODE_TLS_REJECT_UNAUTHORIZED=0` is _unsafe_. It is recommended _only_ for local services using self-signed certificates, such as mage2docker.

## Adding to the codebase

The generated JSON document containing fragment types can and should be committed to source control.

An alternative is to generate the schema during a build and release phase, during CI for example. This is up to the developer.

## Loading into Apollo cache

Once the fragment types JSON document has been generated and added to the codebase, it needs to be loaded into cache.

The following example shows a possible Apollo configuration that creates an introspection fragment matcher and loads it into the in-memory cache.

```ts
import { provideApollo, Apollo } from 'apollo-angular';
import { IntrospectionFragmentMatcher, InMemoryCache } from 'apollo-cache-inmemory';
import { HttpLinkModule, HttpLink } from 'apollo-angular-link-http';

import introspectionQueryResultData from './fragmentTypes.json';

const fragmentMatcher = new IntrospectionFragmentMatcher({
  introspectionQueryResultData
});

const cache = new InMemoryCache({ fragmentMatcher });

@NgModule({
  ...,
  imports: [
    ...,
    HttpLinkModule
  ],
	providers: [
		provideApollo(myApolloOptionsFactory)
	]
})
class AppModule {
  constructor(apollo: Apollo, httpLink: HttpLink) {
    apollo.create({
      link: ApolloLink.from([
        httpLink.create({
          uri: 'https://magento2.test/graphql',
          withCredentials: false,
        }),
      ]),
      cache,
    });
  }
}
```

