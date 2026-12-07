# Caching

A deployed Daffodil storefront has three kinds of responses you can cache:

- The static files of the browser build: JavaScript, CSS, fonts, and images.
- The HTML that server-side rendering (SSR) or prerendering produces.
- The responses of your platform's API.

This guide covers each one, and then shows how to put [Varnish](https://varnish-cache.org/) in front of a storefront.

## Static files

The Angular CLI adds a content hash to the names of the JavaScript and CSS files it builds, such as `main-ABC123.js`. A new build produces new file names, so browsers and CDNs can keep these files indefinitely:

```text
Cache-Control: public, max-age=31536000, immutable
```

Files in `public/` keep their names between builds. Give them a shorter lifetime, or add a version to their names yourself. The Express server that `ng new` generates serves every static file with a one-year `maxAge`, so change it if your `public/` files change between deployments.

## Server-rendered HTML

### Server-rendered pages are anonymous

Daffodil keeps the visitor's cart and customer session in the browser. Requests for pages don't carry them, so the server never knows which cart or customer a request belongs to. It renders the anonymous version of every page, and the browser loads the cart and the customer after hydration.

This has the following consequences for caching:

- **The same URL renders the same HTML for every visitor.** That makes server-rendered catalog pages, such as the home page, category pages, product pages, and CMS pages, good candidates for a shared cache.
- **Cookies don't change the HTML.** Daffodil doesn't read cookies, so a cache can ignore them for page requests. If your own code reads cookies or request headers during SSR, that's no longer true. See [what can make pages vary](#what-can-make-pages-vary).
- **Customer-specific pages gain nothing from SSR.** The server can only render an empty cart, checkout, or account page. Render those routes in the browser with `RenderMode.Client`. See [rendering modes](/docs/guides/deployment/rendering.md#rendering-modes).
- **Customer-specific parts of a page appear after hydration.** For example, the cart item count in the header is empty in the HTML. Reserve space for these elements so the layout doesn't shift.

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

`max-age=0` makes browsers check for a new page on each visit, while `s-maxage` applies only to shared caches such as a CDN or Varnish. Adjust the routes to match your app.

Without cache headers, most CDNs and Varnish don't cache HTML, or cache it for a default lifetime you didn't choose. Set the header explicitly, even if the value is `no-store`.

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

Daffodil doesn't purge caches for you. When a price or product changes on your platform, cached pages keep the old content until they expire. Your platform may purge its own caches, but it doesn't purge the HTML of your storefront.

Choose one of the following approaches:

- **Short lifetimes.** Keep `s-maxage` short, and use `stale-while-revalidate` so visitors rarely wait for a render. This is the simplest approach.
- **Purge on change.** Send purge requests from your platform when catalog data changes, for example from a custom platform extension or an integration. You need to map each change to the URLs it affects.

Cached HTML also carries stale data into the browser. Angular's HTTP transfer cache, which `provideClientHydration` turns on by default, embeds the server's `GET` responses in the page, and the browser reuses them instead of fetching again. Some drivers can embed their own client cache the same way, such as the Magento driver with `withDaffDriverMagentoTransferState`. A page that is five minutes old shows five-minute-old prices and stock until the app fetches that data again.

The cart and checkout always load from the platform in the browser, so customers pay the current price. Keep page lifetimes short enough that the difference between the product page and the cart doesn't surprise customers.

## Platform API responses

Your platform's API has its own cache, which the platform runs. Drivers send requests in a way that lets that cache work, for example by sending cacheable GraphQL queries as `GET` requests. Let the platform's cache handle API responses.

> [!WARNING]
> Don't cache your platform's API responses in the storefront's own cache layer, such as the Varnish instance or CDN in front of your storefront. API responses can belong to one customer, such as their cart, orders, or customer-group prices. A cache that doesn't vary responses exactly the way the platform does will serve one customer's data to another. Route API requests around your storefront's cache, or pass them through it without caching.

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

Keep the following in mind:

- Varnish uses `s-maxage`, then `max-age`, from the storefront's `Cache-Control` header to decide how long to keep a response, and `stale-while-revalidate` to decide how long to serve it stale.
- The VCL above doesn't override Varnish's built-in `vcl_backend_response` logic, which doesn't cache responses that set cookies or send `private`, `no-cache`, or `no-store`.
- Varnish forwards the `Host` header it receives. Your storefront's allowed hosts must include your public domain. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).
- Varnish doesn't terminate TLS. Put a TLS proxy or load balancer in front of it.

The [Docker guide](/docs/guides/deployment/hosting/docker.md#add-varnish) shows how to run this configuration next to the storefront.

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
