---
description: Deploy an Angular storefront to Vercel without losing server-side rendering, using GitHub Actions and Vercel's allowed host names.
---

# Vercel

This guide covers what a Daffodil storefront with server-side rendering (SSR) needs to run on [Vercel](https://vercel.com/).

## Overview

Vercel's built-in Angular [framework preset](https://vercel.com/docs/builds/configure-a-build#framework-preset) deploys only the browser files, as a static site that serves `index.html` for every route. It doesn't run `src/server.ts`, so the storefront loses SSR. To keep SSR, build the storefront yourself and [deploy with GitHub Actions](#deploy-with-github-actions).

## Prerequisites

- An Angular project with SSR and Daffodil, created with `ng new ... --ssr` and `ng add @daffodil/commerce`. See [getting started](/docs/guides/getting-started.md).
- A Vercel account.

## Set up the Vercel project

Create the project by following [Vercel's getting started guide](https://vercel.com/docs/getting-started-with-vercel). Then, before you deploy, change these in the project's **Settings**:

| Setting | Change | Why |
| --- | --- | --- |
| **Build and Deployment** | Set **Framework Preset** to **Other**. Turn on the **Override** toggle for **Build Command**, and leave the command empty. | The [GitHub Actions deploy](#deploy-with-github-actions) uploads a finished build, so Vercel has nothing to build. See [skip build step](https://vercel.com/docs/builds/configure-a-build#skip-build-step). |
| **Environment Variables** | Select **Enable access to System Environment Variables**. | The server code in [allow Vercel's host names](#allow-vercels-host-names) reads them. |
| **Git** | If you imported a Git repository, disconnect it. | Otherwise Vercel deploys a static copy without SSR on every push. |

## Allow Vercel's host names

Angular answers requests for host names you haven't allowed with `400 Bad Request`. Vercel sets the deployment's domains in [system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables), and preview deployments get a new URL each time.

The following example allows those domains, and trusts the headers Vercel adds. In `src/server.ts`, replace `const angularApp = new AngularNodeAppEngine();` with:

```ts
const vercelHosts = [
  process.env['VERCEL_URL'],
  process.env['VERCEL_BRANCH_URL'],
  process.env['VERCEL_PROJECT_PRODUCTION_URL'],
].filter((host): host is string => !!host);

const angularApp = new AngularNodeAppEngine({
  allowedHosts: vercelHosts,
  trustProxyHeaders: ['x-forwarded-host', 'x-forwarded-proto', 'x-forwarded-for'],
});
```

> [!NOTE]
> With these options in `src/server.ts`, Angular ignores the `NG_ALLOWED_HOSTS` and `NG_TRUST_PROXY_HEADERS` environment variables. Don't set them in Vercel.

### Add your other domains

The variables cover:

- The generated deployment URL.
- The branch URL, when Vercel sets it.
- One production domain: the shortest custom domain, or the `.vercel.app` domain if you have none.

Add every other domain you serve to the `vercelHosts` array. This includes the project's `.vercel.app` domain once you add a custom domain. For domains that never change, you can use `projects.<name>.architect.build.options.security.allowedHosts` in `angular.json` instead. Angular combines both lists. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

### Trust Vercel's headers

Vercel sets [`X-Forwarded-Host`, `X-Forwarded-Proto`, and `X-Forwarded-For`](https://vercel.com/docs/headers/request-headers) on every request itself, so it's safe to trust them. Without them, Angular logs a warning for each header, and canonical links and Open Graph tags use `http` instead of `https`. The `trustProxyHeaders` option in the example trusts all three.

### Fix `400 Bad Request`

If every page returns `400 Bad Request`, check that:

- **Enable access to System Environment Variables** is selected.
- Every domain you use is allowed. The function logs name the host name that Angular rejected.

## Deploy with GitHub Actions

Build the storefront in GitHub Actions and deploy it with the [`graycoreio/github-actions/angular-universal-vercel`](https://github.com/graycoreio/github-actions/tree/main/angular-universal-vercel) action. It deploys the browser files as static files, and the server as a Vercel Function that renders every other route.

### Add the secrets

Store these values as GitHub Actions secrets. To find the IDs, run `vercel link` in your project. It writes them to `.vercel/project.json`.

| Action input | Value |
| --- | --- |
| `vercel_org` | `orgId` in `.vercel/project.json` |
| `vercel_project_id` | `projectId` in `.vercel/project.json` |
| `vercel_token` | An [access token](https://vercel.com/account/tokens) from your Vercel account settings |

### Write the workflow

The action deploys the contents of its job's workspace. Use two jobs, as in the action's example workflow:

1. A build job builds the app, and uploads `dist/<project>`, the folder with `browser/` and `server/`, as an artifact.
2. A deploy job downloads the artifact and runs the action.

Set these inputs on the action:

| Input | Value |
| --- | --- |
| `ng_version` | Your Angular major version. Find it in `@angular/core` in `package.json`, or run `ng version`. |
| `ng_ssr_engine` | `AngularNodeAppEngine` |
| `prod` | `true` to deploy to production. Leave it out to create a preview deployment. |

> [!IMPORTANT]
> The defaults for `ng_version` and `ng_ssr_engine` are `19` and `CommonEngine`. They don't work with the `src/server.ts` that Angular generates, and every page fails.

See the action's documentation for its other inputs.

### Open a preview deployment

New Vercel projects protect every URL except production domains with [Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication). Preview URLs, and the URL in the action's `url` output, ask you to log in to Vercel. Visitors use your production domain.

### Remove Magento's `.html` URL suffix

The action sends any path with a file extension to the browser files, not to the server. By default, Magento and Mage-OS add `.html` to product and category URLs, so pages such as `/bag.html` return 404 when you open them directly.

To fix this, in the Magento admin, go to **Stores > Configuration > Catalog > Catalog > Search Engine Optimization**, and set **Product URL Suffix** and **Category URL Suffix** to empty.

> [!WARNING]
> This changes your product and category URLs, so links to the old ones stop working.

## Caching

Vercel's CDN caches static files automatically. It caches server-rendered pages only when they set a shared cache lifetime, such as `s-maxage` in `Cache-Control`. To cache catalog pages, set the header per route. See [set cache headers per route](/docs/guides/deployment/caching.md#set-cache-headers-per-route).

Vercel's CDN:

- Doesn't cache responses that set cookies, or requests that send an `Authorization` header.
- Removes `s-maxage` and `stale-while-revalidate` before the response reaches the browser, unless you also send `CDN-Cache-Control`.

See [Vercel's CDN cache documentation](https://vercel.com/docs/caching/cdn-cache).

> [!WARNING]
> Don't cache pages from the in-memory driver: the **In-Memory** option in `ng add @daffodil/commerce`, or the **Demo** option with **In-Memory Driver** selected. It generates new sample data each time the app starts, and each Vercel Function generates its own. Cached pages can link to products that no longer exist. Use a real commerce backend for anything beyond a quick test.

## Connect a commerce backend

Vercel only hosts the storefront. Your commerce backend, such as Magento or Shopify, runs elsewhere. The [driver](/docs/guides/essentials/drivers.md) calls its API. To set the driver's URL, see your platform's guide: [Magento](/docs/guides/platforms/magento.md#point-the-driver-at-production), [Mage-OS](/docs/guides/platforms/mage-os.md#point-the-driver-at-production), or [Shopify](/docs/guides/platforms/shopify.md#point-the-driver-at-your-store).

### Choose how the browser reaches the API

| Approach | How |
| --- | --- |
| Call the commerce backend directly | Configure the driver with the commerce backend's absolute HTTPS URL. Allow your Vercel domains in the commerce backend's CORS settings. |
| Proxy from the storefront's server | Proxy the API path, such as `/graphql`, in `src/server.ts` before the Angular request handler. See [proxy from the Node.js server](/docs/guides/deployment/cors.md#proxy-from-the-nodejs-server). Every API request then runs the Vercel Function, and counts as a function invocation. |

See [CORS](/docs/guides/deployment/cors.md) to choose between them.

### Set the server's URL

With a proxy, point the driver at `/graphql` in the browser, and straight at the commerce backend on the server. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
