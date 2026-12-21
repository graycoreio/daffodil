---
description: Cache the static files, server-rendered HTML, and platform API responses of an Angular storefront, and put Varnish in front of it.
---

# Caching

This guide covers caching for a deployed Daffodil storefront, and then shows how to put [Varnish](https://varnish-cache.org/) in front of it.

## Overview

A deployed storefront has three kinds of responses you can cache:

- [Static files](#static-files) of the browser build: JavaScript, CSS, fonts, and images.
- [Server-rendered HTML](#server-rendered-html) that server-side rendering (SSR) or prerendering produces.
- [Platform API responses](#platform-api-responses).

## Static files

The Angular CLI adds a content hash to the names of the JavaScript and CSS files it builds, such as `main-ABC123.js`. A new build produces new file names, so browsers and CDNs can keep these files indefinitely:

```text
Cache-Control: public, max-age=31536000, immutable
```

Files in `public/` keep their names between builds. Give them a shorter lifetime, or add a version to their names yourself.

> [!NOTE]
> The server that `ng new` generates in `src/server.ts` serves every static file, including `public/` files, with a one-year `maxAge`. Change it if your `public/` files change between deployments.

## Server-rendered HTML

### Server-rendered pages are anonymous

Daffodil keeps the visitor's cart and customer session in the browser. The server renders the anonymous version of every page, and the browser loads the cart and the customer afterward. This means:

- **The same URL renders the same HTML for every visitor.** That makes server-rendered catalog pages, such as the home page, category pages, product pages, and CMS pages, good candidates for a shared cache.
- **Cookies don't change the HTML.** Daffodil doesn't read cookies, so a cache can ignore them for page requests. If your own code reads cookies or request headers during SSR, that's no longer true. See [what can make pages vary](#what-can-make-pages-vary).
- **Customer-specific pages gain nothing from SSR.** The server can only render an empty cart, checkout, or account page. Render those routes in the browser with `RenderMode.Client`. See [rendering modes](/docs/guides/deployment/rendering.md#rendering-modes).
- **Customer-specific parts of a page appear after the page loads.** For example, the cart item count in the header is empty in the HTML. Reserve space for these elements so the layout doesn't shift.

### Set cache headers per route

Angular lets you set response headers for each route in `src/app/app.routes.server.ts`. The following example lets shared caches keep catalog pages for five minutes and serve a stale copy for a day while they fetch a fresh one. It renders the cart and checkout in the browser:

```ts
import {
  RenderMode,
  ServerRoute,
} from '@angular/ssr';

const catalogCacheControl = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400';

export const serverRoutes: ServerRoute[] = [
  { path: 'cart', renderMode: RenderMode.Client },
  { path: 'checkout/**', renderMode: RenderMode.Client },
  {
    path: '**',
    renderMode: RenderMode.Server,
    headers: { 'Cache-Control': catalogCacheControl },
  },
];
```

`max-age=0` makes browsers check for a new page on each visit. `s-maxage` applies only to shared caches, such as a CDN or Varnish. Adjust the routes to match your app.

> [!IMPORTANT]
> Set a `Cache-Control` header on every route, even if the value is `no-store`. Without one, most CDNs and Varnish don't cache HTML, or cache it for a default lifetime you didn't choose.

### What can make pages vary

A shared cache must store a separate copy of a page for each variation of its HTML. Look for these sources of variation before you cache pages:

| Source                                     | What to do                                                                                                                                                  |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Store view, currency, or language          | Put it in the URL, through the path or the domain. If a cookie or header selects it, the cache has to vary on that value, which lowers the hit rate.     |
| Your own code reading cookies or headers   | Move personalization to the browser, or vary the cache on that exact value.                                                                                 |
| Responses that set cookies                 | Don't cache them. Varnish skips responses with `Set-Cookie` by default; check your CDN.                                                                     |
| Data embedded in the page                  | The HTML contains the API responses the server fetched, including prices and stock. See [keep cached pages fresh](#keep-cached-pages-fresh).                |
| Status codes                               | Caches also store `404` responses. Give not-found pages a shorter lifetime than successful pages.                                                          |

> [!WARNING]
> The in-memory driver generates new sample data each time the app starts, including product URLs. Don't cache a storefront that uses it. A cached page can link to products that no longer exist.

### Keep cached pages fresh

When a price or product changes on your platform, cached pages keep the old content until they expire. Daffodil doesn't purge your storefront's cache, and neither does your platform. Choose one of these approaches:

| Approach | How |
| --- | --- |
| Short lifetimes | Keep `s-maxage` short, and use `stale-while-revalidate` so visitors rarely wait for a render. This is the simplest approach. |
| Purge on change | Send purge requests from your platform when catalog data changes, for example from a custom platform extension or an integration. You need to map each change to the URLs it affects. |

Cached HTML also carries stale data into the browser. Angular's HTTP transfer cache, which `provideClientHydration` turns on by default, embeds the server's `GET` responses in the page, and the browser reuses them instead of fetching again. Some drivers can embed their own client cache the same way, such as the Magento driver with `withDaffDriverMagentoTransferState`. A page that is five minutes old shows five-minute-old prices and stock until the app fetches that data again.

The cart and checkout always load from the platform in the browser, so customers pay the current price. Keep page lifetimes short enough that the difference between the product page and the cart doesn't surprise customers.

## Platform API responses

Your platform's API has its own cache, which the platform runs. Drivers send requests in a way that lets that cache work, for example by sending cacheable GraphQL queries as `GET` requests. Let the platform's cache handle API responses, and send API requests around your storefront's cache or through it without caching.

> [!WARNING]
> Don't cache API responses in the Varnish instance or CDN in front of your storefront. It can serve one customer's cart, orders, or prices to another.

See the guide for your platform:

- [Magento and Mage-OS](/libs/driver/guides/magento.md#caching)
- [Shopify](/libs/driver/guides/shopify.md#caching)

## Put Varnish in front of the storefront

The following VCL caches the storefront's pages and static files based on the `Cache-Control` headers the storefront sends. It assumes your platform's API is on another host, or is routed around this Varnish instance.

```text
vcl 4.1;

backend storefront {
  .host = "storefront";
  .port = "4000";
}

sub vcl_recv {
  if (req.method != "GET" && req.method != "HEAD") {
    return (pass);
  }

  if (req.http.Authorization) {
    return (pass);
  }

  # Daffodil keeps cart and customer state in the browser, so cookies
  # don't change the HTML. Removing them lets Varnish cache the page.
  # Keep any cookie that your own server code reads.
  unset req.http.Cookie;

  return (hash);
}

sub vcl_backend_response {
  # Keep serving a stale page for up to a day while Varnish fetches a
  # fresh copy. A stale-while-revalidate value in Cache-Control sets
  # this too; this line is the fallback.
  if (beresp.grace < 1d) {
    set beresp.grace = 1d;
  }
}
```

To run this configuration next to the storefront, see [add Varnish](/docs/guides/deployment/hosting/docker.md#add-varnish) in the Docker guide, or [cache pages](/docs/guides/deployment/hosting/kubernetes.md#cache-pages) in the Kubernetes guide.

### What Varnish caches

- **How long:** Varnish keeps a response for its `s-maxage`, or its `max-age` if there's no `s-maxage`. It serves a stale copy for the `stale-while-revalidate` time.
- **What it skips:** Varnish doesn't cache responses that set cookies, or that send `private`, `no-cache`, or `no-store`.

### Before you deploy

- **Allow your domain.** Varnish forwards the `Host` header it receives, so your storefront's allowed hosts must include your public domain. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).
- **Add TLS.** Varnish doesn't handle HTTPS. Put a TLS proxy or load balancer in front of it.

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
