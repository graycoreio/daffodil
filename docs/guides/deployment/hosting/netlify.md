# Netlify

This guide takes you from a new Angular project to the Daffodil demo running on [Netlify](https://www.netlify.com/) with server-side rendering (SSR). It uses the demo's in-memory driver, so you don't need a Magento or Shopify backend to complete it.

## Overview

Netlify builds the app, serves its static files, and runs its SSR handler as an [Edge Function](https://docs.netlify.com/build/edge-functions/overview/). Edge Functions run on Deno, not Node.js, and have a [limit of 50 ms of CPU time per request](https://docs.netlify.com/build/edge-functions/limits/), not counting time spent waiting for responses. Keep server-side work per request small. Waiting on your backend's API doesn't count toward the limit. If you connect a commerce backend later, that backend runs separately.

## Prerequisites

- The prerequisites in [getting started](/docs/guides/getting-started.md#prerequisites).
- Git, and a repository on a Git provider that Netlify supports, such as GitHub.
- A Netlify account that can import the repository.

## Create the app

Follow [getting started](/docs/guides/getting-started.md), but name the project `daffodil-netlify` instead of `my-project`, because the paths in this guide use that name:

```bash
npx @angular/cli@22 new daffodil-netlify --ssr --style=scss --routing=true
cd daffodil-netlify
npx ng add @daffodil/commerce
```

When `ng add` asks **Is this a new Angular project?**, answer yes. When it asks which driver to use, choose **Demo**.

Create a `.nvmrc` file next to `package.json` with the major version of the Node.js you use locally:

```bash
node -p "process.versions.node.split('.')[0]" > .nvmrc
```

Netlify uses this file to choose the Node.js version for the build. See [Netlify's dependency configuration](https://docs.netlify.com/build/configure-builds/manage-dependencies/).

Start the app with `npm start` and open `http://localhost:4200`. Confirm that the home page and sample products appear, then stop the server with `Ctrl+C`. The Demo driver adds a debug bar that switches between the in-memory, Magento, and Shopify drivers. Leave **In-Memory Driver** selected for this guide.

## Add the Netlify adapter

Install the [Netlify Angular Runtime](https://github.com/netlify/framework-adapters/tree/main/packages/angular-runtime), version 4.0.0 or later:

```bash
npm install --save-dev @netlify/angular-runtime
```

Replace `src/server.ts` with:

```ts
import {
  AngularAppEngine,
  createRequestHandler,
} from '@angular/ssr';
import {
  getAllowedHosts,
  getContext,
  getTrustProxyHeaders,
} from '@netlify/angular-runtime/app-engine.js';

const angularAppEngine = new AngularAppEngine({
  allowedHosts: getAllowedHosts(),
  trustProxyHeaders: getTrustProxyHeaders(),
});

export async function netlifyAppEngineHandler(request: Request): Promise<Response> {
  const response = await angularAppEngine.handle(request, getContext());
  return response ?? new Response('Not found', { status: 404 });
}

export const reqHandler = createRequestHandler(netlifyAppEngineHandler);
```

`getAllowedHosts` returns the host names of your Netlify project and its deploy previews. Without it, Angular answers every request with `400 Bad Request`. `getTrustProxyHeaders` trusts the `X-Forwarded-For` header that Netlify sets, so Angular sees the visitor's IP address. Add your custom domains to `projects.daffodil-netlify.architect.build.options.security.allowedHosts` in `angular.json`. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

This file replaces the Express server and the `/healthz` route that `ng add` generated. Netlify runs this handler instead and doesn't use either. The `serve:ssr:daffodil-netlify` script in `package.json` no longer starts a server, so keep using `npm start` to run the app locally.

When you run or build the app locally, the adapter warns about missing Netlify environment variables, such as `DEPLOY_ID`. Netlify sets them when it builds your project.

## Configure rendering

Replace `src/app/app.routes.server.ts` with:

```ts
import {
  RenderMode,
  ServerRoute,
} from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '**', renderMode: RenderMode.Server },
];
```

This renders each route on request, instead of trying to prerender the demo's product URLs at build time. See [rendering modes](/docs/guides/deployment/rendering.md#rendering-modes) for how to mix modes in your own storefront.

## Build the app

The demo is larger than the default bundle budget of a new Angular app. In `angular.json`, under `projects.daffodil-netlify.architect.build.configurations.production.budgets`, change the entry with `"type": "initial"`:

```json
{
  "type": "initial",
  "maximumWarning": "2MB",
  "maximumError": "3MB"
}
```

Build the app:

```bash
npm run build
```

The build writes browser files to `dist/daffodil-netlify/browser` and the server bundle to `dist/daffodil-netlify/server`. Because every route renders on the server, `Prerendered 0 static routes` is expected.

Fix any compilation or budget errors before you continue.

## Add the Netlify configuration

Create `netlify.toml` next to `package.json`:

```toml
[build]
  command = "npm run build"
  publish = "dist/daffodil-netlify/browser"
```

Netlify detects the Angular project and runs the adapter, which packages the server bundle as an Edge Function. The publish directory only contains browser files, so uploading it by hand doesn't deploy the SSR handler.

Don't add a catch-all `/* /index.html 200` rewrite. That rewrite is for apps without SSR, and the SSR handler already serves every route. Netlify also runs the SSR handler before its redirect rules. See [Angular on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/angular/).

## Import the repository

Commit the app, including `package-lock.json`, `.nvmrc`, and `netlify.toml`, and push it to your Git provider. Don't commit `node_modules` or `dist`.

In Netlify:

1. On the **Projects** page, open **Add new project** and select **Import an existing project**.
2. Connect your Git provider and select the repository.
3. Select the branch to deploy, such as `main`.
4. Check the build settings, then select **Deploy**. The button shows your project name.

| Setting           | Value                                      |
| ----------------- | ------------------------------------------ |
| Base directory    | Empty, because the app is at the root      |
| Build command     | `npm run build`                            |
| Publish directory | `dist/daffodil-netlify/browser`            |

The demo needs no secrets. Check the deploy log for `Writing Angular SSR Edge Function ...` to confirm that the adapter ran and packaged the Edge Function.

When the deploy is published, open the `https://<project-name>.netlify.app` address. Each push to the selected branch starts a new deploy.

## Adapt the setup to your storefront

### An app in a subdirectory

If your app is in a subdirectory, such as `frontend/my-project`, set Netlify's base directory to that path, and keep `netlify.toml` there. Paths in `netlify.toml` are relative to the base directory, so the publish directory is `dist/my-project/browser`.

That assumes the app has its own `package.json` and lockfile. If dependencies are installed at the repository root, follow [Netlify's monorepo configuration](https://docs.netlify.com/build/configure-builds/monorepos/).

### Connect a commerce backend

Netlify only hosts the storefront. Your commerce backend, such as Magento or Shopify, runs elsewhere, and the browser has to reach its API. Use one of these approaches:

- Configure the driver with the backend's absolute HTTPS URL, and allow your Netlify domains in the backend's CORS settings.
- Proxy the backend's API path, such as `/graphql`, in `src/server.ts` before the Angular request handler, so the browser calls it on your storefront's domain. The proxy runs in the same Edge Function as SSR, so every API request is an Edge Function invocation.

See [CORS](/docs/guides/deployment/cors.md) to choose between them. With a proxy, use `isPlatformServer` to point the driver straight at the backend during SSR. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

On Netlify, the proxy goes in `netlifyAppEngineHandler`, before `angularAppEngine.handle`. The handler runs in an Edge Function, so forward the request with `fetch` instead of Express middleware such as `http-proxy-middleware`. A redirect in `netlify.toml` can't proxy the path, because Netlify runs the SSR handler before its redirect rules.

### Configuration

Netlify's environment variables don't reach browser code unless you add a build step that writes them into the app. To use a different backend URL per environment, create environment files with `ng generate environments` and select one per build configuration. See Angular's [guide to configuring application environments](https://angular.dev/tools/cli/environments).

### Caching

Netlify doesn't cache SSR responses unless they send cache headers. See [caching](/docs/guides/deployment/caching.md) before you add them. Don't cache pages from the in-memory driver. It generates new sample data each time the app starts, so a cached page can link to products that no longer exist.

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
