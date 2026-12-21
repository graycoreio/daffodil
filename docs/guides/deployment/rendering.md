---
description: Set up server-side rendering and prerendering for an Angular storefront, with the render modes and allowed hosts every SSR deployment needs.
---

# Server rendering

Server-side rendering (SSR) and prerendering create a page's HTML before it reaches the browser, so visitors and search engines see content without waiting for JavaScript. This guide covers the setup that every SSR deployment of a Daffodil storefront needs, whichever host you use.

## Rendering modes

> [!IMPORTANT]
> Prerender every page you can. Prerendered pages are static files, so they're cheap to serve, don't call your commerce backend on each visit, and load faster. Use `RenderMode.Server` only for pages whose data changes too often to rebuild, or that are too many to build. See [choose how pages render](/docs/guides/deployment/overview.md#choose-how-pages-render).

`src/app/app.routes.server.ts` sets how each route renders. Angular's guide explains each [rendering mode](https://angular.dev/guide/ssr#rendering-modes).

| Mode | Renders the page |
| --- | --- |
| `RenderMode.Prerender` | Once, at build time, as a static file in `browser/`. |
| `RenderMode.Server` | On the server, on each request. |
| `RenderMode.Client` | In the browser. The server sends an empty page. |

The following example shows a typical storefront that uses all three:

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

Daffodil keeps the visitor's cart and customer session in the browser, so the server can only render an empty cart, checkout, or account page. Render those pages in the browser. See [server-rendered pages are anonymous](/docs/guides/deployment/caching.md#server-rendered-pages-are-anonymous) for what this means for caching.

### Prerender product and category pages

Angular's default `ng new` setup prerenders every route. Prerendering only finds routes without parameters on its own. To prerender product and category pages, list their parameters with `getPrerenderParams`, and render the routes you don't list on the server. See Angular's guide to [prerendering parameterized routes](https://angular.dev/guide/ssr#parameterized-routes).

## Allowed hosts

Angular's SSR server only renders requests for host names you allow, and answers any other request with `400 Bad Request`. This stops attackers from making your server fetch data from a host they choose. See Angular's [guide to preventing server-side request forgery](https://angular.dev/best-practices/security#preventing-server-side-request-forgery-ssrf).

### Allow your domains

List your storefront's domains in `angular.json`, under the build target's options. The following example allows `www.example.com` and every subdomain of `example.com`:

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

### Trust proxy headers

If a proxy or load balancer in front of your server sends `X-Forwarded-Host` or `X-Forwarded-Proto`, Angular ignores those headers unless you trust them. Trust them with the `trustProxyHeaders` option, or the `NG_TRUST_PROXY_HEADERS` variable.

### Set them at run time

You can set both with environment variables, without rebuilding:

| Variable | Value |
| --- | --- |
| `NG_ALLOWED_HOSTS` | Comma-separated host names. Angular adds them to the list in `angular.json`. |
| `NG_TRUST_PROXY_HEADERS` | Comma-separated proxy headers to trust, such as `x-forwarded-host,x-forwarded-proto`. |

> [!NOTE]
> Angular ignores these variables if `src/server.ts` passes `allowedHosts` or `trustProxyHeaders` to `AngularNodeAppEngine`.
