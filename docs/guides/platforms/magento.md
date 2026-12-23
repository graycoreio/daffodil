---
description: Connect an Angular storefront to your Magento Open Source store through its GraphQL API, then deploy the two together behind one domain.
---

# Magento

This tutorial connects a local Daffodil storefront to your [Magento Open Source](https://magento-opensource.com/) store, then deploys the two together behind one domain. If you run Mage-OS, follow the [Mage-OS guide](/docs/guides/platforms/mage-os.md) instead. It has the same steps, with the differences for Mage-OS.

## Overview

Daffodil talks to Magento through drivers. A driver translates Daffodil's requests, such as "get this product", into Magento GraphQL queries. See [drivers](/docs/guides/essentials/drivers.md) for how they work.

## Supported versions

Daffodil supports the [Magento Open Source versions under standard support by Adobe](https://magento.watch/versions#magento-community).

## Supported features

See [driver compatibility](/docs/guides/platforms/driver-compatibility.md) for the packages that have Magento drivers.

## Prerequisites

- The [prerequisites of Getting started](/docs/guides/getting-started.md#prerequisites).
- A Magento store with shell access, to run `composer` and `bin/magento`. If you don't have one, [run Magento locally](#run-magento-locally).
- [Magento Marketplace access keys](https://experienceleague.adobe.com/en/docs/commerce-operations/installation-guide/prerequisites/authentication-keys), if you install Magento or its sample data yourself. Composer uses them to download packages from `repo.magento.com`.

## Connect to your store

### Create a Daffodil store

Create an Angular project, and add Daffodil to it with the Magento driver:

```bash
npx @angular/cli@22 new my-project --ssr --style=scss --routing=true
cd my-project
npx ng add @daffodil/commerce --is-new-project --driver=magento
```

`ng add` adds the Magento driver to `src/app/app.config.ts`, and points it at a public demo store:

```ts
import { provideMagentoDriver } from '@daffodil/driver/magento/2.4.8';

provideMagentoDriver({
  uri: 'https://demo.mage-os.org/graphql',
});
```

The following steps point it at your own store.

### Run Magento locally

> [!NOTE]
> If you already have a Magento store to connect to, skip this step.

For local development, run Magento in the [Magento 2 devcontainer](https://github.com/graycoreio/magento2-devcontainer). It runs Magento and its services, such as the database, search, and cache, in containers that are set up like production.

1. Follow the devcontainer's [getting started guide](https://devcontainer.mappia.io/getting-started.html) to create a new Magento project, or add the devcontainer to an existing one.
2. Run the `composer` and `bin/magento` commands in this tutorial inside the devcontainer.

The devcontainer serves Magento at `http://localhost:8000/`, so its GraphQL endpoint is `http://localhost:8000/graphql`. If VS Code forwards a different port, use the address from its **Ports** tab.

### Add sample data

> [!TIP]
> If your store already has a catalog, skip this step.

A new Magento store has no products or categories, so your storefront has nothing to show. Install Magento's sample data. If your project's Composer repository is `repo.magento.com`, `sampledata:deploy` needs your Marketplace access keys:

```bash
bin/magento sampledata:deploy
bin/magento setup:upgrade
bin/magento indexer:reindex
bin/magento cache:flush
```

Don't skip `indexer:reindex`. GraphQL doesn't return the new products and categories until Magento rebuilds its indexes.

> [!NOTE]
> These commands assume developer or default mode. In production mode, also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy` after `setup:upgrade`.

### Check the endpoint

Before you change the storefront, check that Magento answers GraphQL queries. Replace the URL with your store's endpoint:

```bash
curl -g 'http://localhost:8000/graphql?query={storeConfig{store_code}}'
```

Magento responds with JSON such as `{"data":{"storeConfig":{"store_code":"default"}}}`. If you get an error or HTML instead, fix Magento before you continue.

### Point the driver at your store

In `src/app/app.config.ts`, find the `provideMagentoDriver` call that `ng add` added. Change only that call, and keep every other provider.

The following example points the driver at the devcontainer, and pins the `default` store view. Set `uri` to your store's GraphQL endpoint, and import `HttpHeaders`:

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

For every option `provideMagentoDriver` accepts, see `DaffMagentoDriverConfig` and the [`@daffodil/driver` Magento guide](/libs/driver/guides/magento.md).

### Configure CORS

During development, your storefront runs on `http://localhost:4200`, and Magento runs on a different origin, such as `http://localhost:8000`. The browser only accepts Magento's responses if Magento sends cross-origin resource sharing (CORS) headers, and Magento doesn't send them by default.

Without CORS, the first page you load still renders, because the server fetches its data. Requests from the browser then fail, for example when you open another page.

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

See the module's [configuration guide](https://github.com/graycoreio/magento2-cors/blob/master/docs/stories/configuring-the-headers.md) for each setting, and [CORS](/docs/guides/deployment/cors.md) for how CORS works and what it costs.

> [!TIP]
> To avoid CORS during development, use Angular's development proxy instead. See [local development](/docs/guides/deployment/cors.md#local-development).

### Run your storefront

1. Start your storefront:

   ```bash
   npm start
   ```

2. Open `http://localhost:4200`, and check that:
   - The home page lists your store's products.
   - The navigation shows your store's categories.
   - Selecting a product opens its product page.
3. Open a product page. In your browser's developer tools, the **Network** tab shows `GET` requests to your store's `/graphql` endpoint. The first page you load shows none, because the server already fetched its data.

The starter app has no category page, so selecting a category shows the not-found page. That's expected.

If the page stays empty:

| Symptom                                                    | What to check                                                                                     |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| The browser console shows a CORS error                     | The allowed origins and headers in [configure CORS](#configure-cors).                             |
| Requests to `/graphql` fail with a network error or `404`  | The `uri` in `app.config.ts`. Run the `curl` command from [check the endpoint](#check-the-endpoint). |
| Requests succeed, but return no products or categories     | The `Store` header, and that you ran `indexer:reindex` after you added products.                  |

### Set your Magento version

> [!NOTE]
> This step is optional for a first connection. The drivers that `ng add` imports already work with current Magento versions.

Daffodil ships a driver for each range of Magento versions. `ng add` imports specific driver versions, such as `@daffodil/product/driver/magento/2.4.7`. With `auto` imports, Daffodil selects the drivers for your Magento version at build time instead, so you can upgrade Magento without changing your imports. See [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers).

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

During `npm start`, the driver calls your local store. A deployed storefront calls Magento at a production URL instead. The server needs an absolute URL, while the browser can use a relative path.

> [!NOTE]
> The examples in this section import `provideMagentoDriver` from `@daffodil/driver/magento/auto`, which only works after you [set your Magento version](#set-your-magento-version). If you skipped that step, import it from `@daffodil/driver/magento/2.4.8` instead.

The following example picks the local URL during development, and a different production URL on the server and in the browser. Save it as `src/app/magento-driver.config.ts`:

```ts
import { isPlatformServer } from '@angular/common';
import { HttpHeaders } from '@angular/common/http';
import {
  inject,
  InjectionToken,
  isDevMode,
  PLATFORM_ID,
} from '@angular/core';

import { DaffMagentoDriverConfig } from '@daffodil/driver/magento';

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

> [!IMPORTANT]
> By default, `ng build` prerenders pages on the build machine, so the build calls `SERVER_MAGENTO_URI`. Make sure the build can reach that URL, or render the pages that call Magento on the server. See the [server rendering guide](/docs/guides/deployment/rendering.md). The storefront's server also needs your domain in its [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

When the server and the browser call different URLs, the browser repeats every query after the page loads. The `withDaffDriverMagentoTransferState` feature sends the server's results to the browser with the page instead.

In `src/app/app.config.ts`:

1. Replace your existing `provideMagentoDriver` import with the following.
2. Pass the `MAGENTO_DRIVER_CONFIG` token to `provideMagentoDriver` instead of the object.
3. Add the `withDaffDriverMagentoTransferState` feature.

```ts
import {
  ApplicationConfig,
  makeStateKey,
} from '@angular/core';

import { withDaffDriverMagentoTransferState } from '@daffodil/driver/magento';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';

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

#### Set Magento's base URLs

Magento builds the URLs in its responses, such as product image URLs, from its `web/secure/base_url` and `web/unsecure/base_url` settings. Set both to your public domain on each store view that the storefront uses, so that the browser doesn't call an internal host name. Set them at the store view scope, so that the admin keeps its own URL.

The following example sets them for the `default` store view. Replace `default` with your store view's code, and `www.example.com` with your domain:

```bash
bin/magento config:set --scope=stores --scope-code=default web/secure/base_url https://www.example.com/
bin/magento config:set --scope=stores --scope-code=default web/unsecure/base_url https://www.example.com/
```

If you've set `web/secure/base_media_url`, `web/unsecure/base_media_url`, `web/secure/base_static_url`, or `web/unsecure/base_static_url`, point them at your public domain too. By default they follow the base URLs.

> [!NOTE]
> Magento also uses these base URLs in the links it sends by email, such as password reset links. Those links then open on the storefront, so the storefront needs routes for them.

### Serve Magento from its own domain

If the browser calls Magento on a different domain than the storefront, for example `https://magento.example.com/graphql`, keep the CORS module from [configure CORS](#configure-cors), and add your storefront's production origin to the allowed origins:

```bash
bin/magento config:set web/graphql/cors_allowed_origins https://www.example.com
bin/magento cache:flush
```

List every origin that calls this Magento store, including preview deployments. Keep `http://localhost:4200` only on the store you develop against.

This setup is slower than serving both from one domain, because the browser sends a preflight request before most GraphQL requests.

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

- **No CORS.** The browser calls `/graphql` on the storefront's own domain, so it doesn't send preflight requests, and you don't configure CORS in Magento.
- **Cached queries.** The gateway sends `/graphql` to Varnish, not to PHP, so Varnish answers cacheable queries without calling Magento.
- **Fast server rendering.** The storefront's server calls Varnish inside the cluster, at `http://magento-varnish/graphql`. The request skips public DNS, TLS, and the gateway, and Varnish caches these responses too.

To set up this deployment:

1. Run Magento in the cluster, with Varnish as its full-page cache. Mappia is a Helm chart that runs Magento, Varnish, and Magento's other services in Kubernetes:

   <example name="mappia" simple></example>

2. Before you build the storefront, set `SERVER_MAGENTO_URI` in `src/app/magento-driver.config.ts` to the Varnish service's in-cluster URL, such as `http://magento-varnish/graphql`. See [point the driver at production](#point-the-driver-at-production).
3. Deploy the storefront to the same cluster. See [Kubernetes](/docs/guides/deployment/hosting/kubernetes.md).
4. Route your domain's `/graphql`, `/media`, and `/static` paths to Magento's Varnish service, and everything else to the storefront.

#### Render pages on the server

The in-cluster URL only works inside the cluster. By default, Angular prerenders every route during `ng build`, on a machine that can't reach the cluster's services. The following example renders every page on the server instead. Replace `src/app/app.routes.server.ts` with it:

```ts
import {
  RenderMode,
  ServerRoute,
} from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '**', renderMode: RenderMode.Server },
];
```

See the [server rendering guide](/docs/guides/deployment/rendering.md) to prerender some pages against a URL the build can reach.

## How to upgrade Magento with a Daffodil storefront

### Upgrade Magento

The following example upgrades to `2.4.7-p11`. Replace it with the version you're upgrading to:

```bash
composer require magento/product-community-edition=2.4.7-p11 --no-update
composer update
bin/magento setup:upgrade
bin/magento cache:flush
```

> [!NOTE]
> In production mode, also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy` after `setup:upgrade`.

### Update the driver version

The following steps assume `auto` imports. See [set your Magento version](#set-your-magento-version). With imports pinned to a version, such as `@daffodil/product/driver/magento/2.4.7`, Daffodil keeps using that driver until you change the imports.

1. Check the new version with `bin/magento --version`.
2. In `angular.json`, set `drivers.magento` in the `build` target's `options` to the new version.

> [!WARNING]
> If you skip this step, the build keeps using the drivers for your old Magento version. If the new version changed or removed a field that those drivers query, pages that need it can't load their data.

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

- [Magento caching](/libs/driver/guides/magento.md#caching): how the Magento driver works with Magento's full-page cache.
- [GraphQL query limits](/libs/driver/guides/magento.md#graphql-query-limits): the query size that Magento accepts.
- [Stores with a custom GraphQL schema](/libs/driver/guides/magento.md#stores-with-a-custom-graphql-schema): how to generate the possible types and the types of a store with modules or customizations.
- [Storefront caching](/docs/guides/deployment/caching.md): how to cache your storefront's pages.

## Get help

If you run into a problem that this tutorial doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
