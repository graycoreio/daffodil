---
description: Deploy an Angular storefront to Netlify with server-side rendering in an Edge Function, starting from a new Angular project.
---

# Netlify

This guide takes you from a new Angular project to the Daffodil demo running on [Netlify](https://www.netlify.com/) with server-side rendering (SSR). It uses the demo's in-memory driver, so you don't need a Magento or Shopify backend to complete it.

## Overview

Netlify builds the app, serves its static files, and runs its SSR handler as an [Edge Function](https://docs.netlify.com/build/edge-functions/overview/).

> [!NOTE]
> Edge Functions run on Deno, not Node.js, and have a [limit of 50 ms of CPU time per request](https://docs.netlify.com/build/edge-functions/limits/). Waiting on your commerce backend's API doesn't count toward the limit. Keep the server's other work per request small.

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

When `ng add` asks:

- **Is this a new Angular project?**, answer **yes**.
- **Which driver to use**, choose **Demo**.

### Set the Node.js version

Netlify reads `.nvmrc` to choose the Node.js version for the build. Create it next to `package.json` with the major version of the Node.js you use locally:

```bash
node -p "process.versions.node.split('.')[0]" > .nvmrc
```

See [Netlify's dependency configuration](https://docs.netlify.com/build/configure-builds/manage-dependencies/).

### Check the app locally

1. Start the app with `npm start`.
2. Open `http://localhost:4200`, and confirm that the home page and sample products appear.
3. Stop the server with `Ctrl+C`.

The Demo driver adds a debug bar that switches between the in-memory, Magento, and Shopify drivers. Leave **In-Memory Driver** selected for this guide.

## Add the Netlify adapter

Install the [Netlify Angular Runtime](https://github.com/netlify/framework-adapters/tree/main/packages/angular-runtime), version 4.0.0 or later:

```bash
npm install --save-dev @netlify/angular-runtime
```

The following example runs Angular in Netlify's Edge Function, and allows your Netlify host names. Replace `src/server.ts` with it:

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

| Function | What it does |
| --- | --- |
| `getAllowedHosts` | Returns the host names of your Netlify project and its deploy previews. Without it, Angular answers every request with `400 Bad Request`. |
| `getTrustProxyHeaders` | Trusts the `X-Forwarded-For` header that Netlify sets, so Angular sees the visitor's IP address. |

Add your custom domains to `projects.daffodil-netlify.architect.build.options.security.allowedHosts` in `angular.json`. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

This file replaces the Express server and the `/healthz` route that `ng add` generated. The `serve:ssr:daffodil-netlify` script in `package.json` no longer starts a server, so keep using `npm start` to run the app locally.

> [!NOTE]
> When you run or build the app locally, the adapter warns about missing Netlify environment variables, such as `DEPLOY_ID`. You can ignore these warnings. Netlify sets the variables when it builds your project.

## Configure rendering

The following example renders every route on the server, instead of trying to prerender the demo's product URLs at build time. Replace `src/app/app.routes.server.ts` with it:

```ts
import {
  RenderMode,
  ServerRoute,
} from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '**', renderMode: RenderMode.Server },
];
```

See [rendering modes](/docs/guides/deployment/rendering.md#rendering-modes) for how to mix modes in your own storefront.

## Build the app

The demo is larger than a new Angular app's default bundle budget. The following example raises the budget. In `angular.json`, under `projects.daffodil-netlify.architect.build.configurations.production.budgets`, change the entry with `"type": "initial"`:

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

Fix any compilation or budget errors before you continue. The build writes browser files to `dist/daffodil-netlify/browser`, and the server bundle to `dist/daffodil-netlify/server`. Because every route renders on the server, `Prerendered 0 static routes` is expected.

## Add the Netlify configuration

Create `netlify.toml` next to `package.json`:

```toml
[build]
  command = "npm run build"
  publish = "dist/daffodil-netlify/browser"
```

Netlify detects the Angular project and runs the adapter, which packages the server bundle as an Edge Function. The publish directory only contains browser files, so uploading it by hand doesn't deploy the SSR handler.

> [!WARNING]
> Don't add a catch-all `/* /index.html 200` rewrite. That rewrite is for apps without SSR. The SSR handler already serves every route. See [Angular on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/angular/).

## Import the repository

Commit the app, including `package-lock.json`, `.nvmrc`, and `netlify.toml`, and push it to your Git provider. Don't commit `node_modules` or `dist`.

In Netlify:

1. On the **Projects** page, open **Add new project** and select **Import an existing project**.
2. Connect your Git provider and select the repository.
3. Select the branch to deploy, such as `main`.
4. Check that the build settings match the following, then select **Deploy**. The button shows your project name.

   | Setting | Value |
   | --- | --- |
   | Base directory | Empty, because the app is at the root |
   | Build command | `npm run build` |
   | Publish directory | `dist/daffodil-netlify/browser` |

The demo needs no secrets. Each push to the selected branch starts a new deploy.

### Check the deploy

1. In the deploy log, look for `Writing Angular SSR Edge Function ...`. It confirms that the adapter packaged the Edge Function.
2. When the deploy is published, open `https://<project-name>.netlify.app`.

## Adapt the setup to your storefront

### An app in a subdirectory

If your app is in a subdirectory, such as `frontend/my-project`, and has its own `package.json` and lockfile:

1. Set Netlify's base directory to that path.
2. Keep `netlify.toml` in that directory.
3. Set the publish directory relative to it: `dist/my-project/browser`.

If dependencies are installed at the repository root, follow [Netlify's monorepo configuration](https://docs.netlify.com/build/configure-builds/monorepos/) instead.

### Connect a commerce backend

Netlify only hosts the storefront. Your commerce backend, such as Magento or Shopify, runs elsewhere. The [driver](/docs/guides/essentials/drivers.md) calls its API. To set the driver's URL, see your platform's guide: [Magento](/docs/guides/platforms/magento.md#point-the-driver-at-production), [Mage-OS](/docs/guides/platforms/mage-os.md#point-the-driver-at-production), or [Shopify](/docs/guides/platforms/shopify.md#point-the-driver-at-your-store).

| Approach | How |
| --- | --- |
| Call the commerce backend directly | Configure the driver with the commerce backend's absolute HTTPS URL. Allow your Netlify domains in the commerce backend's CORS settings. |
| Proxy from the storefront's server | In `netlifyAppEngineHandler`, before `angularAppEngine.handle`, forward the API path, such as `/graphql`, with `fetch`. Express middleware such as `http-proxy-middleware` doesn't run in an Edge Function. Every API request then counts as an Edge Function invocation. |

See [CORS](/docs/guides/deployment/cors.md) to choose between them. With a proxy, point the driver at `/graphql` in the browser, and straight at the commerce backend on the server. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

> [!NOTE]
> A redirect in `netlify.toml` can't proxy the API path, because Netlify runs the SSR handler before its redirect rules.

### Use a different commerce backend per environment

Netlify's environment variables don't reach browser code, unless you add a build step that writes them into the app. Instead, create environment files with `ng generate environments`, and select one per build configuration. See Angular's [guide to configuring application environments](https://angular.dev/tools/cli/environments).

### Caching

Netlify doesn't cache server-rendered pages unless they send cache headers. See [caching](/docs/guides/deployment/caching.md) before you add them.

> [!WARNING]
> Don't cache pages from the in-memory driver. It generates new sample data each time the app starts, so a cached page can link to products that no longer exist.

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
