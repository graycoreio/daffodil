# Magento

This tutorial connects a local Daffodil storefront to your [Magento Open Source](https://magento-opensource.com/) store, then deploys the two together behind one domain. If you run Mage-OS, follow the [Mage-OS guide](/docs/guides/platforms/mage-os.md) instead. It has the same steps, with the differences for Mage-OS.

Daffodil talks to Magento through drivers. A driver translates Daffodil's requests, such as "get this product", into Magento GraphQL queries. See [drivers](/docs/guides/essentials/drivers.md) for how they work.

## Supported versions

Daffodil supports the [Magento Open Source versions under standard support by Adobe](https://magento.watch/versions#magento-community).

## Supported features

See [driver compatibility](/docs/guides/platforms/driver-compatibility.md) for the packages that have Magento drivers. `ng add` sets up the product, navigation, and external router drivers. To use another package with Magento, such as `@daffodil/cart`, install it and add its Magento driver provider, such as `provideDaffCartMagentoDriver()` from `@daffodil/cart/driver/magento/2.4.7`, next to the others in `app.config.ts`.

## Prerequisites

- A [working local Daffodil store](/docs/guides/getting-started.md). This tutorial assumes a standalone Angular app with server-side rendering (SSR), which is what Getting started creates.
- The Magento driver, chosen when `ng add @daffodil/commerce` asks which driver to use. To skip the prompt in a new project, run `npx ng add @daffodil/commerce --driver=magento`. `ng add` then adds `provideMagentoDriver({ uri: "https://demo.mage-os.org/graphql" })` to `src/app/app.config.ts`.
- A Magento store with shell access, to run `composer` and `bin/magento`. If you don't have one, [run Magento locally](#run-magento-locally).
- [Magento Marketplace access keys](https://experienceleague.adobe.com/en/docs/commerce-operations/installation-guide/prerequisites/authentication-keys), if you install Magento or its sample data yourself. Composer uses them to download packages from `repo.magento.com`.

## Connect to your store

By default, `ng add` points the Magento driver at a public demo store. The following steps point it at your own store.

### Run Magento locally

> [!WARNING]
> If you already have a Magento store to connect to, skip this step.

For local development, run Magento in the [Magento 2 devcontainer](https://github.com/graycoreio/magento2-devcontainer). It runs Magento and its services, such as the database, search, and cache, in containers that are set up like production. Follow its [getting started guide](https://devcontainer.mappia.io/getting-started.html) to create a new Magento project or add the devcontainer to an existing one. Run the `composer` and `bin/magento` commands in this tutorial inside the devcontainer.

The devcontainer serves Magento at `http://localhost:8000/`, so its GraphQL endpoint is `http://localhost:8000/graphql`. If VS Code forwards a different port, use the address from its **Ports** tab.

### Add sample data

> [!WARNING]
> If your store already has a catalog, skip this step.

A new Magento store has no products or categories, so your storefront has nothing to show.

Install Magento's sample data. `sampledata:deploy` downloads packages from your project's Composer repository. If that's `repo.magento.com`, it needs your Marketplace access keys:

```bash
bin/magento sampledata:deploy
bin/magento setup:upgrade
bin/magento indexer:reindex
bin/magento cache:flush
```

GraphQL doesn't return the new products and categories until Magento rebuilds its indexes, so don't skip `indexer:reindex`. These commands assume developer or default mode. In production mode, also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy` after `setup:upgrade`.

### Check the endpoint

Before you change the storefront, check that Magento answers GraphQL queries. Replace the URL with your store's endpoint:

```bash
curl -g 'http://localhost:8000/graphql?query={storeConfig{store_code}}'
```

Magento responds with JSON such as `{"data":{"storeConfig":{"store_code":"default"}}}`. If you get an error or HTML instead, fix Magento before you continue.

### Point the driver at your store

In `src/app/app.config.ts`, find the `provideMagentoDriver` call that `ng add` added. Change only that call, and keep every other provider. Set `uri` to your store's GraphQL endpoint. If you run the devcontainer, use `http://localhost:8000/graphql`. Also import `HttpHeaders`:

```ts
import { HttpHeaders } from '@angular/common/http';

// In the providers array:
provideMagentoDriver({
  uri: 'http://localhost:8000/graphql',
  // Pin the store view, so the storefront doesn't change if Magento's default store view changes.
  headers: new HttpHeaders({ Store: 'default' }),
}),
```

Set the `Store` header to the code of the store view the storefront shows. To list your store views and their codes, run:

```bash
bin/magento store:list
```

`provideMagentoDriver` creates the GraphQL client that every Magento driver uses. It accepts apollo-angular's `HttpLink` options, such as `uri` and `headers`, plus `possibleTypes` and `typePolicies`. See `DaffMagentoDriverConfig`. See the [`@daffodil/driver` Magento guide](/libs/driver/guides/magento.md) for what the driver sets up.

### Configure CORS

During development, your storefront runs on `http://localhost:4200` and Magento runs on a different origin, such as `http://localhost:8000`. A different port counts as a different origin, so the browser only accepts Magento's responses if Magento sends cross-origin resource sharing (CORS) headers. Magento doesn't send them by default.

Without CORS, when you load your storefront for the first time, the page you load will still render, because the server fetches it with SSR. However, requests from the browser then fail, for example when you open another page.

1. Install the [`graycoreio/magento2-cors`](https://github.com/graycoreio/magento2-cors) module. Its Composer package is [`graycore/magento2-cors`](https://packagist.org/packages/graycore/magento2-cors):

   ```bash
   composer require graycore/magento2-cors
   bin/magento module:enable Graycore_Cors
   bin/magento setup:upgrade
   ```

2. Allow your local storefront's origin, the headers the driver sends, and the `X-Magento-Cache-Id` header the driver reads:

   ```bash
   bin/magento config:set web/graphql/cors_allowed_origins http://localhost:4200
   bin/magento config:set web/graphql/cors_allowed_methods "GET, POST, OPTIONS"
   bin/magento config:set web/graphql/cors_allowed_headers "Content-Type, Authorization, Store, X-Magento-Cache-Id"
   bin/magento config:set web/graphql/cors_expose_headers X-Magento-Cache-Id
   bin/magento config:set web/graphql/cors_max_age 86400
   bin/magento cache:flush
   ```

See the module's [configuration guide](https://github.com/graycoreio/magento2-cors/blob/master/docs/stories/configuring-the-headers.md) for each setting, and [CORS](/docs/guides/deployment/cors.md) for how CORS works and what it costs. To avoid CORS during development instead, use Angular's development proxy. See [local development](/docs/guides/deployment/cors.md#local-development).

### Run your storefront

Start your storefront:

```bash
npm start
```

Open `http://localhost:4200`:

- The home page lists your store's products.
- The navigation shows your store's categories.
- Selecting a product opens its product page.

The starter app has no category page, so selecting a category shows the not-found page. That's expected.

Open a product page. In your browser's developer tools, the **Network** tab shows `GET` requests to your store's `/graphql` endpoint. The first page you load shows none, because the server already fetched its data.

If the page stays empty:

| Symptom                                                    | What to check                                                                                     |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| The browser console shows a CORS error                     | The allowed origins and headers in [configure CORS](#configure-cors).                             |
| Requests to `/graphql` fail with a network error or `404`  | The `uri` in `app.config.ts`. Run the `curl` command from [check the endpoint](#check-the-endpoint). |
| Requests succeed, but return no products or categories     | The `Store` header, and that you ran `indexer:reindex` after you added products.                  |

See the [CORS troubleshooting table](/docs/guides/deployment/cors.md#troubleshooting) for more cases.

### Set your Magento version

This step is optional for a first connection. The drivers that `ng add` imports already work with current Magento versions.

Magento's GraphQL API changes between versions, so Daffodil ships a driver for each range of Magento versions. `ng add` imports specific driver versions, such as `@daffodil/product/driver/magento/2.4.7` and `@daffodil/external-router/driver/magento/2.4.3`. With `auto` imports, Daffodil selects the drivers for your Magento version at build time instead, so you can upgrade Magento without changing your imports. See [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers).

To find your Magento version, run:

```bash
bin/magento --version
```

It prints a line such as `Magento CLI 2.4.7-p11`. Use the version number, `2.4.7-p11`, in the following steps.

If Daffodil doesn't ship a driver for your exact version, it selects the closest older one. See [how a version is selected](/docs/guides/essentials/drivers.md#how-a-version-is-selected).

In `angular.json`, each target is under `projects.<your-project>.architect`, where `<your-project>` is your project's name.

1. Change the `build` target's `builder` to `@daffodil/commerce:application`, and add `drivers` to its existing `options`. Keep every other option, such as `browser`, `server`, and `ssr`:

   ```json
   {
     "build": {
       "builder": "@daffodil/commerce:application",
       "options": {
         "drivers": {
           "magento": "2.4.7-p11"
         },
         "browser": "src/main.ts",
         ...
       },
       ...
     }
   }
   ```

2. Change the `serve` target's `builder` to `@daffodil/commerce:dev-server`, so that `npm start` uses the same drivers. Keep its `configurations`:

   ```json
   {
     "serve": {
       "builder": "@daffodil/commerce:dev-server",
       ...
     }
   }
   ```

3. If your project has a `test` target, change its `builder` to `@daffodil/commerce:unit-test`. Otherwise, your tests can't resolve `auto` imports. This builder only supports Vitest. If your project uses Karma, see [Karma](/docs/guides/developer-tools/workspace-configuration.md#karma).
4. Add a `sync-drivers` target next to the others:

   ```json
   {
     "sync-drivers": {
       "builder": "@daffodil/commerce:sync"
     }
   }
   ```

   Run it, so that your editor and `tsc` resolve `auto` imports. Replace `my-project` with your project's name:

   ```bash
   npx ng run my-project:sync-drivers
   ```

5. In `src/app/app.config.ts`, change every import that ends in a Magento version to its `auto` subpackage. For example, change `@daffodil/product/driver/magento/2.4.7` to `@daffodil/product/driver/magento/auto`, and `@daffodil/external-router/driver/magento/2.4.3` to `@daffodil/external-router/driver/magento/auto`.

See [workspace configuration](/docs/guides/developer-tools/workspace-configuration.md) for each builder's options.

## Deploy with Magento

A Daffodil storefront only communicates with Magento over GraphQL. Before you deploy, choose whether the browser reaches Magento's `/graphql` endpoint on the storefront's domain or on a domain of its own.

### Point the driver at production

During `npm start`, the driver calls your local store. A deployed storefront calls Magento at a production URL instead, and the server and the browser may need different URLs. The server needs an absolute URL, while the browser can use a relative path.

The snippets in this section import from `@daffodil/driver/magento/auto`. `auto` imports only work after you [set your Magento version](#set-your-magento-version). If you skipped that step, import from `@daffodil/driver/magento/2.4.7` instead.

Create `src/app/magento-driver.config.ts` with an injection token that picks the URL:

```ts
import { isPlatformServer } from '@angular/common';
import { HttpHeaders } from '@angular/common/http';
import {
  inject,
  InjectionToken,
  isDevMode,
  PLATFORM_ID,
} from '@angular/core';

import { DaffMagentoDriverConfig } from '@daffodil/driver/magento/auto';

// The endpoint from "Point the driver at your store".
const LOCAL_MAGENTO_URI = 'http://localhost:8000/graphql';
// The URL the browser calls in production.
const BROWSER_MAGENTO_URI = '/graphql';
// The URL the server calls in production.
const SERVER_MAGENTO_URI = 'https://www.example.com/graphql';

export const MAGENTO_DRIVER_CONFIG = new InjectionToken<DaffMagentoDriverConfig>('MAGENTO_DRIVER_CONFIG', {
  providedIn: 'root',
  factory: () => ({
    uri: isDevMode()
      ? LOCAL_MAGENTO_URI
      : isPlatformServer(inject(PLATFORM_ID)) ? SERVER_MAGENTO_URI : BROWSER_MAGENTO_URI,
    // Use the store view code from "Point the driver at your store".
    headers: new HttpHeaders({ Store: 'default' }),
  }),
});
```

Set the production URLs for the setup you choose in the following sections:

| Setup | `BROWSER_MAGENTO_URI` | `SERVER_MAGENTO_URI` |
| ----- | --------------------- | -------------------- |
| [One domain](#serve-magento-and-the-storefront-from-one-domain) | `/graphql` | `https://www.example.com/graphql` |
| [Its own domain](#serve-magento-from-its-own-domain) | `https://magento.example.com/graphql` | `https://magento.example.com/graphql` |
| [Kubernetes](#deploy-to-kubernetes) | `/graphql` | `http://magento-varnish/graphql` |

By default, `ng build` prerenders pages on the build machine, so the build calls `SERVER_MAGENTO_URI`, and prerendered pages show Magento's data from build time. Make sure the build can reach that URL, or render the pages that call Magento on the server. See [server-side rendering and prerendering](/docs/guides/deployment/rendering.md). The storefront's server also needs your domain in its allowed hosts. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

Angular only reuses the server's `GET` responses in the browser when both called the same URL. When the URLs differ, the browser repeats every query after the page loads. The `withDaffDriverMagentoTransferState` feature sends the server's results to the browser with the page instead.

In `src/app/app.config.ts`, import the token, pass it to `provideMagentoDriver` instead of the object, and add the feature. Replace your existing `provideMagentoDriver` import:

```ts
import {
  ApplicationConfig,
  makeStateKey,
} from '@angular/core';

import {
  provideMagentoDriver,
  withDaffDriverMagentoTransferState,
} from '@daffodil/driver/magento/auto';

import { MAGENTO_DRIVER_CONFIG } from './magento-driver.config';

export const appConfig: ApplicationConfig = {
  providers: [
    // Keep the other providers that `ng add` added.
    provideMagentoDriver(
      MAGENTO_DRIVER_CONFIG,
      withDaffDriverMagentoTransferState(makeStateKey('magento-apollo-state')),
    ),
  ],
};
```

### Serve Magento and the storefront from one domain

We recommend serving Magento and the storefront from one domain. A reverse proxy in front of them, such as the one your [hosting platform](/docs/guides/deployment/overview.md#host-guides) provides, routes each request by its path:

| Path                            | Destination                         |
| ------------------------------- | ----------------------------------- |
| `/graphql`, `/media`, `/static` | Magento, through Magento's Varnish  |
| Everything else                 | The storefront                      |

The browser calls `/graphql` on the storefront's own origin, so you don't configure CORS, and the browser doesn't send preflight requests. See [serve the API from the storefront's origin](/docs/guides/deployment/cors.md#serve-the-api-from-the-storefronts-origin).

Any reverse proxy can route the requests, such as a load balancer, a CDN, Varnish, a Kubernetes gateway, or the storefront's own Node.js server. The proxy must forward:

- `GET` and `POST` requests, including the query string of `GET` requests.
- The `Content-Type`, `Authorization`, `X-Magento-Cache-Id`, and `Store` request headers.
- The `X-Magento-Cache-Id` response header and every `Set-Cookie` header.

If you use Varnish, send `/graphql` through it, not directly to PHP, so that Varnish can cache GraphQL queries. See [caching](/libs/driver/guides/magento.md#caching) in the `@daffodil/driver` Magento guide.

Daffodil's drivers only call `/graphql`. If you add code that calls other Magento paths, such as REST endpoints under `/rest`, route those paths to Magento as well.

Magento builds the URLs in its responses, such as product image URLs, from its `web/secure/base_url` and `web/unsecure/base_url` settings. Set both to your public domain on each store view that the storefront uses, so that the browser doesn't call an internal host name. Set them at the store view scope, so that the admin keeps its own URL. Replace `default` with your store view's code:

```bash
bin/magento config:set --scope=stores --scope-code=default web/secure/base_url https://www.example.com/
bin/magento config:set --scope=stores --scope-code=default web/unsecure/base_url https://www.example.com/
```

If you've set `web/secure/base_media_url`, `web/unsecure/base_media_url`, `web/secure/base_static_url`, or `web/unsecure/base_static_url`, point them at your public domain too. By default they follow the base URLs.

Magento also uses these base URLs in the links it sends by email, such as password reset links. Those links then open on the storefront, so the storefront needs routes for them.

### Serve Magento from its own domain

If the browser calls Magento on a different domain than the storefront, for example `https://magento.example.com/graphql`, keep the CORS module from [configure CORS](#configure-cors), and add your storefront's production origin to the allowed origins:

```bash
bin/magento config:set web/graphql/cors_allowed_origins https://www.example.com
bin/magento cache:flush
```

List every origin that calls this Magento store, including preview deployments. Keep `http://localhost:4200` only on the store you develop against. The browser sends a preflight request before most GraphQL requests, so this model is slower than serving both from one domain.

### Deploy to Kubernetes

The most performant way to run Magento and the storefront is in one cluster, behind one domain, with every GraphQL request going through Varnish:

```mermaid
flowchart TB
  accTitle: Magento and the storefront in one Kubernetes cluster
  accDescr: The browser calls one domain. The gateway sends /graphql, /media, and /static to the Varnish service and everything else to the storefront. The storefront's server calls the Varnish service inside the cluster. Varnish only calls Magento on cache misses.

  browser(["Browser"])

  subgraph cluster["Kubernetes cluster"]
    gateway["Gateway<br/>www.example.com"]
    storefront["Storefront<br/>Node.js server"]
    subgraph backend["magento-varnish service"]
      direction LR
      varnish["Varnish"]
      platform["Magento<br/>PHP"]
      varnish -- "cache misses" --> platform
    end
  end

  browser --> gateway
  gateway -- "everything else" --> storefront
  gateway -- "/graphql, /media, /static" --> backend
  storefront -- "SSR, inside the cluster" --> backend

  classDef cache fill:#1f66ff,stroke:#093cf3,color:#ffffff
  class varnish cache
```

- The browser calls `/graphql` on the storefront's own domain, so it doesn't send preflight requests, and you don't configure CORS in Magento.
- The gateway sends `/graphql` to Varnish, not to PHP, so Varnish answers cacheable queries without calling Magento.
- When the storefront renders a page on the server, it calls Varnish's service inside the cluster, at `http://magento-varnish/graphql`. The request doesn't leave the cluster, and skips public DNS, TLS, and the gateway. Varnish caches these responses too. Magento's Varnish configuration includes the host name in its cache key, so it caches server-side requests separately from browser requests.

To set up this deployment:

- Run Magento in the cluster, with Varnish as its full-page cache. Mappia is a Helm chart that runs Magento, Varnish, and Magento's other services in Kubernetes:

  <daff-docs-example-viewer example="mappia" simple></daff-docs-example-viewer>

- Before you build the storefront, in `src/app/magento-driver.config.ts`, from [point the driver at production](#point-the-driver-at-production), set `SERVER_MAGENTO_URI` to the Varnish service's in-cluster URL, such as `http://magento-varnish/graphql`.
- Deploy the storefront to the same cluster. See [Kubernetes](/docs/guides/deployment/hosting/kubernetes.md).
- Route your domain's `/graphql`, `/media`, and `/static` paths to Magento's Varnish service, and everything else to the storefront.

The in-cluster URL only works inside the cluster. By default, Angular prerenders every route during `ng build`, on a machine that can't reach the cluster's services. Render the pages that call Magento on the server instead. In `src/app/app.routes.server.ts`:

```ts
import {
  RenderMode,
  ServerRoute,
} from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '**', renderMode: RenderMode.Server },
];
```

See [server-side rendering and prerendering](/docs/guides/deployment/rendering.md) to prerender some pages against a URL the build can reach.

## How to upgrade Magento with a Daffodil storefront

### Upgrade Magento

Replace `2.4.7-p11` with the version you're upgrading to:

```bash
composer require magento/product-community-edition=2.4.7-p11 --no-update
composer update
bin/magento setup:upgrade
bin/magento cache:flush
```

In production mode, also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy` after `setup:upgrade`.

### Update the driver version

The following steps assume `auto` imports. See [set your Magento version](#set-your-magento-version). With imports pinned to a version, such as `@daffodil/product/driver/magento/2.4.7`, Daffodil keeps using that driver until you change the imports.

Check the new version with `bin/magento --version`. In `angular.json`, set `drivers.magento` in the `build` target's `options` to the new version.

If you skip this step, the build keeps selecting the drivers for your old Magento version. They keep sending the queries that version supports. If the new version changed or removed a field that one of those queries uses, the query fails with a GraphQL error, and the page that needs it can't load its data.

### Sync the drivers

Replace `my-project` with your project's name:

```bash
npx ng run my-project:sync-drivers
```

If you skip this step, the build still uses the new drivers, but your editor and `tsc` check your code against the old ones.

### Build and deploy the storefront

```bash
npm run build
```

## Further reading

- [Magento Caching](/libs/driver/guides/magento.md#caching): how the Magento driver works with Magento's full-page cache.
- [GraphQL query limits](/libs/driver/guides/magento.md#graphql-query-limits): the query size that Magento accepts.
- [Storefront Caching](/docs/guides/deployment/caching.md): how to cache your storefront's pages.

## Get help

If you run into a problem that this tutorial doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
