# Server-side rendering and prerendering

Server-side rendering (SSR) and prerendering create a page's HTML before it reaches the browser, so visitors and search engines see content without waiting for JavaScript. This guide covers the setup that every SSR deployment of a Daffodil storefront needs, whichever host you use.

## Rendering modes

> [!IMPORTANT]
> Prerender every page you can. Prerendered pages are static files, so they cost almost nothing to serve, don't call your backend when visitors view them, and load faster than server-rendered pages. Use `RenderMode.Server` only for pages whose data changes too often to rebuild for, or that are too many to build. See [choose how pages render](/docs/guides/deployment/overview.md#choose-how-pages-render).

`src/app/app.routes.server.ts` sets how each route renders. Angular's guide explains each [rendering mode](https://angular.dev/guide/ssr#rendering-modes):

- `RenderMode.Server` renders the page on each request.
- `RenderMode.Prerender` renders the page once, at build time, and writes it to `browser/` as a static file.
- `RenderMode.Client` sends an empty page and renders it in the browser.

A typical storefront uses all three:

```ts
import {
  RenderMode,
  ServerRoute,
} from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Content pages, prerendered at build time.
  { path: 'about', renderMode: RenderMode.Prerender },
  // Customer-specific pages. The server can't see the cart or customer.
  { path: 'cart', renderMode: RenderMode.Client },
  { path: 'checkout/**', renderMode: RenderMode.Client },
  { path: 'account/**', renderMode: RenderMode.Client },
  // Everything else, such as products that weren't prerendered.
  { path: '**', renderMode: RenderMode.Server },
];
```

Daffodil keeps the visitor's cart and customer session in the browser, so the server always renders the anonymous version of a page. Rendering cart, checkout, and account pages on the server only produces an empty page, so render them in the browser. See [caching](/docs/guides/deployment/caching.md#server-rendered-pages-are-anonymous) for what that means for caching.

> [!NOTE]
> Angular's default `ng new` setup prerenders every route (`path: '**', renderMode: RenderMode.Prerender`). Prerendering can only find routes without parameters on its own. To prerender product and category pages, list their parameters with `getPrerenderParams`, and render the routes you don't list on the server. See Angular's guide to [prerendering parameterized routes](https://angular.dev/guide/ssr#parameterized-routes).

## Allowed hosts

Angular's SSR server only renders requests whose `Host` header you allow. It answers requests for any other host with `400 Bad Request`. This protects your server from requests that would make it fetch data from a host an attacker chooses. See Angular's [guide to preventing server-side request forgery](https://angular.dev/best-practices/security#preventing-server-side-request-forgery-ssrf).

List your storefront's domains in `angular.json`, under the build target's options:

```json
{
  "build": {
    "options": {
      "security": {
        "allowedHosts": ["www.example.com", "*.example.com"]
      }
    }
  }
}
```

If a proxy or load balancer in front of your server sends `X-Forwarded-Host` or `X-Forwarded-Proto`, Angular ignores those headers unless you trust them with the `trustProxyHeaders` option.

You can also set both at run time with environment variables, without rebuilding:

| Variable                 | Value                                                                       |
| ------------------------ | --------------------------------------------------------------------------- |
| `NG_ALLOWED_HOSTS`       | Comma-separated host names. Angular adds them to the list in `angular.json`. |
| `NG_TRUST_PROXY_HEADERS` | Comma-separated proxy headers to trust, such as `x-forwarded-host,x-forwarded-proto`. |

`AngularNodeAppEngine` only reads these variables when `src/server.ts` doesn't pass the matching `allowedHosts` or `trustProxyHeaders` option to its constructor.
