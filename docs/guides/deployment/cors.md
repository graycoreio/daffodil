---
description: Learn when an Angular storefront needs CORS to reach its Magento or Shopify API, and how to serve the API from the same origin or allow it.
---

# CORS

Browsers don't let a page read responses from another origin unless that origin allows it with Cross-Origin Resource Sharing (CORS) headers. This guide explains when a Daffodil storefront runs into CORS, and the two ways to deal with it.

## When you need CORS

Your storefront needs CORS when the browser sends driver requests to a different origin than the storefront. An origin is the scheme, host, and port of a URL, so `https://www.example.com` and `https://api.example.com` are different origins.

Whether you need it depends on your driver:

- **In-memory driver:** never, because its requests never leave the app.
- **Other drivers:** it depends on where the platform's API runs. Some hosted APIs allow cross-origin requests out of the box. Self-hosted APIs often don't.

> [!TIP]
> CORS only applies in the browser, not to requests the server makes during server-side rendering (SSR). If a page renders on the server but its data fails to load in the browser, check the browser console for a CORS error.

## What CORS protects

CORS protects your visitors, not your API. The API's CORS headers tell the browser which other sites may read its responses in a visitor's browser.

- **It doesn't stop clients outside a browser.** Scripts, `curl`, and server-side code ignore CORS, so your API still needs its own authentication.
- **It doesn't stop every request from being sent.** For some requests, the browser sends them and only hides the response.

## Serve the API from the storefront's origin

We recommend this setup for production, because it avoids CORS entirely. Route the API's path, such as `/api`, on your storefront's domain to your backend, and point the driver at that path in the browser. The browser then makes same-origin requests, which need no CORS headers.

You can route the API's path with whatever sits in front of your storefront:

- A Kubernetes gateway. See [Kubernetes](/docs/guides/deployment/hosting/kubernetes.md#route-the-commerce-backends-api).
- A CDN or load balancer rule that sends the API's path to the backend and everything else to the storefront.
- A Varnish or nginx configuration with two backends.
- A proxy in your storefront's Node.js server. See [proxy from the Node.js server](#proxy-from-the-nodejs-server).

Whichever you use, it must:

- Forward every method the driver uses. GraphQL drivers often send cacheable queries as `GET` requests, and other operations as `POST`. See [caching](/docs/guides/deployment/caching.md#platform-api-responses).
- Keep the request body and the request headers the driver sends, such as `Content-Type`, `Authorization`, and any platform-specific headers.
- Keep the response headers the driver reads, and every `Set-Cookie` header.

### Proxy from the Node.js server

Install [`http-proxy-middleware`](https://github.com/chimurai/http-proxy-middleware) with npm:

```bash
npm install http-proxy-middleware --save
```

Install with yarn:

```bash
yarn add http-proxy-middleware
```

The following `src/server.ts` excerpt forwards `/api` to the backend at `https://api.example.com`. Register it before Angular's request handler, so that Angular doesn't try to render `/api` as a page.

```ts
import { createProxyMiddleware } from 'http-proxy-middleware';

app.use(
  createProxyMiddleware({
    // Use a fixed backend. Never let the request choose the destination.
    target: 'https://api.example.com',
    changeOrigin: true,
    pathFilter: '/api',
  }),
);

// Static files and the Angular request handler follow.
```

### Use different URLs on the server and in the browser

In the browser, the driver can use the relative `/api` path. On the server, send requests straight to the backend instead of back through the storefront's public domain.

The following example picks the URL by platform. Pass `API_URL` to your driver's configuration:

```ts
import { isPlatformServer } from '@angular/common';
import { inject, InjectionToken, PLATFORM_ID } from '@angular/core';

export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => (isPlatformServer(inject(PLATFORM_ID)) ? 'https://api.example.com/api' : '/api'),
});
```

## Configure CORS on the API

If the browser calls the API on its own origin, the API has to send CORS headers. A layer in front of it, such as a CDN, Varnish, or nginx, can send them instead. Configure the following:

| Setting           | Value                                                                                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Allowed origins   | Your storefront origins, for example `https://www.example.com`. List each one.                                                                                    |
| Allowed methods   | Every method the driver sends, such as `GET` and `POST`. The API must also answer `OPTIONS` preflight requests.                                                   |
| Allowed headers   | Every request header the driver sends that isn't on the browser's safelist. This includes `Content-Type` for JSON bodies, `Authorization`, and custom headers.    |
| Exposed headers   | Every response header the driver reads. Without it, the browser hides the header from the driver.                                                                 |
| Allow credentials | Only if the driver relies on cookies. Browsers then reject `*` as the allowed origin.                                                                             |
| Max age           | A long value such as `86400`, so browsers repeat fewer preflight requests. Browsers cap this value. For example, Chrome caches a preflight for at most two hours. |

> [!WARNING]
> List your origins instead of allowing any origin. With cookies, allowing any origin lets every site send requests as your logged-in customers and read the responses. Include any preview deployments you test against.

### Costs of cross-origin requests

CORS works, but it's slower:

- **Preflight requests.** Most API requests need an extra `OPTIONS` request first, which adds a round trip.
- **Separate connections.** The browser opens new connections to the API's origin, including DNS lookup and TLS setup.

Use CORS for previews, and serve the API from the storefront's origin in production.

## Local development

During `ng serve`, you can avoid CORS with Angular's [development proxy](https://angular.dev/tools/cli/serve#proxying-to-a-backend-server). The proxy only exists in the development server. A deployed storefront needs one of the setups above.

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
