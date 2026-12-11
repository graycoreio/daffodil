# CORS

Browsers don't let a page read responses from another origin unless that origin allows it. A server allows it by sending Cross-Origin Resource Sharing (CORS) headers. This guide explains when a Daffodil storefront runs into CORS and the two ways to deal with it.

## When you need CORS

Your storefront needs CORS when the browser sends driver requests to a different origin than the storefront itself. An origin is the scheme, host, and port of a URL, so `https://www.example.com` and `https://api.example.com` are different origins.

The in-memory driver never needs CORS, because its requests never leave the app. For other drivers, it depends on where the platform's API runs and whether it sends CORS headers. Some hosted APIs allow cross-origin requests out of the box. Self-hosted APIs often don't.

CORS only applies in the browser. Requests the server makes during server-side rendering (SSR) are not subject to CORS, so a page that renders on the server and then fails in the browser is often a CORS problem.

This can sometimes make confusing situations where your build succeeds, but running the app on some new origin fails.

## What CORS protects

CORS protects your visitors, not your API. The browser enforces it, and the API's CORS headers tell the browser which other sites may read the API's responses in a visitor's browser.

- It doesn't stop clients outside a browser. Scripts, `curl`, and server-side code ignore CORS, so your API still needs its own authentication.
- It doesn't stop every cross-origin request from being sent. The browser sends simple requests, such as plain `GET` requests and form posts, and only hides the response. Requests with a JSON body or custom headers need a preflight request first, and the browser doesn't send them if the preflight fails.

## Serve the API from the storefront's origin

The recommended production setup avoids CORS entirely. Route the API's path, such as `/api`, on your storefront's domain to your backend, and point the driver at that path in the browser. The browser then makes same-origin requests, which need no CORS headers and no preflight requests.

You can route the API's path with whatever sits in front of your storefront:

- A Kubernetes gateway that sends the API's path to the backend. See [Kubernetes](/docs/guides/deployment/hosting/kubernetes.md).
- A CDN or load balancer rule that sends the API's path to the backend and everything else to the storefront.
- A Varnish or nginx configuration with two backends.
- A proxy in your storefront's Node.js server, as in the following section.

### Proxy from the Node.js server

The following `src/server.ts` excerpt uses [`http-proxy-middleware`](https://github.com/chimurai/http-proxy-middleware) to forward `/api` to the backend. Register it before Angular's request handler so that Angular doesn't try to render `/api` as a page.

Install with npm:

```bash
npm install http-proxy-middleware --save
```

Install with yarn:

```bash
yarn add http-proxy-middleware
```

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

Whichever proxy you use, it must:

- Forward every method the driver uses. GraphQL drivers often send cacheable queries as `GET` requests with the query in the URL, and other operations as `POST`. See [caching](/docs/guides/deployment/caching.md#platform-api-responses).
- Keep the request body and the request headers the driver sends, such as `Content-Type`, `Authorization`, and any platform-specific headers.
- Keep the response headers the driver reads and every `Set-Cookie` header.

### Use different URLs on the server and in the browser

In the browser, the driver can use the relative `/api` path. On the server, send requests straight to the backend instead of back through the storefront's public domain. Choose the URL by platform, then pass it to your driver's configuration:

```ts
import { isPlatformServer } from '@angular/common';
import { inject, InjectionToken, PLATFORM_ID } from '@angular/core';

export const API_URL = new InjectionToken<string>('API_URL', {
	providedIn: 'root',
	factory: () => (isPlatformServer(inject(PLATFORM_ID)) ? 'https://api.example.com/api' : '/api'),
});
```

## Configure CORS on the API

If the browser must call the API on its own origin, the API, or a layer in front of it such as a CDN, Varnish, or nginx, has to send CORS headers. Configure the following:

| Setting           | Value                                                                                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Allowed origins   | Your storefront origins, for example `https://www.example.com`. List each one.                                                                                    |
| Allowed methods   | Every method the driver sends, such as `GET` and `POST`. The API must also answer `OPTIONS` preflight requests.                                                   |
| Allowed headers   | Every request header the driver sends that isn't on the browser's safelist. This includes `Content-Type` for JSON bodies, `Authorization`, and custom headers.    |
| Exposed headers   | Every response header the driver reads. Without it, the browser hides the header from the driver.                                                                 |
| Allow credentials | Only if the driver relies on cookies. Browsers then reject `*` as the allowed origin.                                                                             |
| Max age           | A long value such as `86400`, so browsers repeat fewer preflight requests. Browsers cap this value. For example, Chrome caches a preflight for at most two hours. |

> [!WARNING]
> Prefer a list of origins to `*`. With credentials, `*` doesn't work at all, and allowing any origin lets every site send cookie-authenticated requests and read the responses. Without credentials, `*` exposes only what anyone can already fetch, but a list keeps working if you add cookies later. Include preview deployments you test against.

### Costs of cross-origin requests

CORS works, but it has costs in production:

- **Preflight requests.** JSON bodies and headers such as `Authorization` make most API requests need a preflight `OPTIONS` request, which adds a round trip. Browsers cache preflight responses per URL, so `GET` queries with the query in the URL each need their own preflight.
- **Separate connections.** The browser opens new connections to the API's origin, including DNS lookup and TLS setup.

For these reasons, use CORS for previews, and serve the API from the storefront's origin in production.

## Local development

During `ng serve`, you can avoid CORS with Angular's [development proxy](https://angular.dev/tools/cli/serve#proxying-to-a-backend-server). The proxy only exists in the development server. A deployed storefront needs one of the setups above.

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
