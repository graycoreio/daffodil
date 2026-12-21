# DigitalOcean

This guide takes you from a new Angular project to the Daffodil demo running as a Node.js web service on [DigitalOcean App Platform](https://docs.digitalocean.com/products/app-platform/), with server-side rendering (SSR). It uses the demo's in-memory driver, so you don't need a commerce backend to complete it.

## Overview

App Platform builds the app and runs its Node.js server for you. You don't need to create a Droplet or write a Dockerfile.

## Prerequisites

- The prerequisites in [getting started](/docs/guides/getting-started.md#prerequisites).
- Git, and a repository on GitHub, GitLab, or Bitbucket.
- A DigitalOcean account that can create App Platform apps. Review the price of the service size you select.

## Create the app

Create an Angular project with SSR, and add Daffodil to it. The rest of this guide uses the project name `daffodil-digitalocean` in paths, so use the same name.

```bash
npx @angular/cli@22 new daffodil-digitalocean --ssr --style=scss --routing=true
cd daffodil-digitalocean
npx ng add @daffodil/commerce --is-new-project --driver=demo
```

### Check the app locally

1. Start the app with `npm start`.
2. Open `http://localhost:4200`, and confirm that the home page and sample products appear.

The demo's driver switcher starts on **In-Memory Driver**, which needs no commerce backend. Leave it on that driver for this guide.

## Set the Node.js version and start command

Run the following commands:

```bash
npm pkg set "engines.node=$(node -p "process.versions.node.split('.')[0]").x"
npm pkg set 'scripts.start:ssr=node dist/daffodil-digitalocean/server/server.mjs'
npm install --package-lock-only
```

| Command | What it does |
| --- | --- |
| `npm pkg set "engines.node=..."` | Sets `engines.node` in `package.json` to the major version of the Node.js you use locally. App Platform builds and runs the app with that version. |
| `npm pkg set 'scripts.start:ssr=...'` | Adds a `start:ssr` script that starts the built server. App Platform runs it. `npm start` stays the development command. |
| `npm install --package-lock-only` | Updates `package-lock.json`. Commit it, and keep only one lockfile. |

> [!IMPORTANT]
> App Platform removes development dependencies after the build. Anything the server needs at run time must be a production dependency. See the [Node.js buildpack documentation](https://docs.digitalocean.com/products/app-platform/reference/buildpacks/nodejs/).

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

## Check the server

You don't need to change `src/server.ts`. It already:

- Has the `/healthz` route that `ng add @daffodil/commerce` added. App Platform uses it to tell when the app is ready.
- Serves static files from `browser/`, and renders every other request.
- Listens on the `PORT` environment variable.
- Reads the host names it renders for from the `NG_ALLOWED_HOSTS` environment variable, which you set in [create the App Platform app](#create-the-app-platform-app). You don't need to change `angular.json`. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

## Build and test locally

The demo is larger than a new Angular app's default bundle budget. The following example raises the budget. In `angular.json`, under `projects.daffodil-digitalocean.architect.build.configurations.production.budgets`, change the entry with `"type": "initial"`:

```json
{
  "type": "initial",
  "maximumWarning": "2MB",
  "maximumError": "3MB"
}
```

Then test the build:

1. Build the app, and start the server the same way App Platform will. On Windows, set the environment variables with your shell's syntax.

   ```bash
   npm run build
   PORT=8080 NG_ALLOWED_HOSTS=localhost npm run start:ssr
   ```

2. In another terminal, check the server. `/healthz` should return `200` with `ok`, and the home page should return `200`.

   ```bash
   curl -i http://localhost:8080/healthz
   curl -I http://localhost:8080/
   ```

3. Open `http://localhost:8080`, and use **View Page Source** to confirm that the page's visible text is in the HTML.

## Create the App Platform app

Commit the app, and push it to your Git provider.

### Add the web service

1. In DigitalOcean, choose **Create**, then **App Platform**.

   ![The Create menu in DigitalOcean, with App Platform under Core Cloud](/docs/guides/deployment/hosting/digitalocean/create-menu.webp)

2. Under **Choose source**, select the **Git repository** tab, then select your Git provider.

   ![The Choose source step of Create an app, with the Git repository tab and the Git provider options](/docs/guides/deployment/hosting/digitalocean/choose-source.webp)

3. If DigitalOcean doesn't have access to your Git provider account, connect the account. Your Git provider asks you to authorize DigitalOcean. Give it access to the repository you pushed.
4. Select the repository and the branch to deploy, then choose **Next**.
5. Under **Configure app**, give the component the settings in the following table.

See [creating apps](https://docs.digitalocean.com/products/app-platform/how-to/create-apps/).

| Setting | Value |
| --- | --- |
| Source directory | `/` |
| Resource type | Web Service |
| Build command | `npm run build` |
| Run command | `npm run start:ssr` |
| Public HTTP port | `8080` |
| HTTP request routes | `/` |

The following example shows the component with these settings:

![The settings of a web service in App Platform, with the build command, run command, and public HTTP port](/docs/guides/deployment/hosting/digitalocean/resource-settings.webp)

To change a setting, choose **Edit** in its section. The following example shows the **Network** section, which has the public HTTP port and the HTTP request routes:

![The Network section of a web service in App Platform, with the public HTTP port set to 8080 and one route](/docs/guides/deployment/hosting/digitalocean/network-settings.webp)

> [!WARNING]
> Use a web service, not a static site. A static site can't run the SSR server. Also, don't use `ng serve` as the run command, and don't build in the run command. See [build and run commands](https://docs.digitalocean.com/products/app-platform/how-to/build-run-commands/).

### Add environment variables

Add these environment variables to the component, with the **Run Time** scope:

| Key | Value |
| --- | --- |
| `PORT` | `8080`. It must match the **Public HTTP port**. |
| `NG_ALLOWED_HOSTS` | `${APP_DOMAIN}`. Enter it as written. App Platform replaces it with your app's primary domain. |
| `NODE_ENV` | `production` |

See [App Platform environment variables](https://docs.digitalocean.com/products/app-platform/how-to/use-environment-variables/).

### Set the health check

Set the component's HTTP health check path to `/healthz`. If the creation flow doesn't show the setting, change it in the component's settings after you create the app. See [health checks](https://docs.digitalocean.com/products/app-platform/how-to/manage-health-checks/).

![The readiness check of a component in App Platform, with the HTTP type and the path set to /healthz](/docs/guides/deployment/hosting/digitalocean/health-check.webp)

### Create the app

1. Select a region and size, then create the app.
2. In the build logs, check that the build finishes.
3. In the runtime logs, check that the server is listening on port `8080`.

   ![The Runtime Logs tab of an app in App Platform, where the server says it is listening on port 8080](/docs/guides/deployment/hosting/digitalocean/runtime-logs.webp)

If the build succeeds but the health check fails, check the run command, `PORT`, and the public HTTP port.

## Verify the deployment

Open the `https://<app-name>.ondigitalocean.app` URL from the app's overview:

![The overview of an app in App Platform, with its Healthy status and its ondigitalocean.app URL](/docs/guides/deployment/hosting/digitalocean/app-overview.webp)

1. Request `/healthz`, and confirm that it returns `ok`.
2. Open the home page, and confirm that products and images load.

   ![The home page of the Daffodil demo on App Platform, with its sample products](/docs/guides/deployment/hosting/digitalocean/home-page.webp)

### Use your own domain

1. Add the domain in [App Platform's domain settings](https://docs.digitalocean.com/products/app-platform/how-to/manage-domains/).
2. Add it to `NG_ALLOWED_HOSTS`, for example `${APP_DOMAIN},www.example.com`.
3. Redirect the `ondigitalocean.app` domain to your own, so search engines don't index both. Add a redirect rule that matches `${STARTER_DOMAIN}` to the app spec. The domain settings page shows an example.

![The domain settings of an app in App Platform, with its domains and its HTTP redirect rules](/docs/guides/deployment/hosting/digitalocean/domains.webp)

> [!NOTE]
> `${APP_DOMAIN}` always holds the primary domain. If you make your own domain primary, `${APP_DOMAIN}` changes to it, and the `ondigitalocean.app` URL returns `400 Bad Request`.

## Adapt the setup to your storefront

### Connect a commerce backend

App Platform only hosts the storefront. Your commerce backend, such as Magento or Shopify, runs elsewhere. The [driver](/docs/guides/essentials/drivers.md) calls its API. To set the driver's URL, see your platform's guide: [Magento](/docs/guides/platforms/magento.md#point-the-driver-at-production), [Mage-OS](/docs/guides/platforms/mage-os.md#point-the-driver-at-production), or [Shopify](/docs/guides/platforms/shopify.md#point-the-driver-at-your-store).

| Approach | How |
| --- | --- |
| Call the commerce backend directly | Configure the driver with the commerce backend's absolute HTTPS URL. Allow your App Platform domains in the commerce backend's CORS settings. |
| Proxy from the storefront's server | Proxy the API path, such as `/graphql`, in `src/server.ts` before the Angular request handler. See [proxy from the Node.js server](/docs/guides/deployment/cors.md#proxy-from-the-nodejs-server). |

See [CORS](/docs/guides/deployment/cors.md) to choose between them. With a proxy, point the driver at `/graphql` in the browser, and straight at the commerce backend on the server. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

A home page that renders doesn't prove that the commerce backend works. In a test environment:

1. Open the home page of the deployed app.
2. Open the browser's developer tools, select the **Network** tab, and filter by **Fetch/XHR**.
3. Select a product. Navigating from the home page makes the browser send the driver's requests, so they appear in the list.
4. Select a request to your commerce backend, such as `graphql`. Confirm that its status is `200`, and that its response has `data` and no `errors`. A GraphQL API returns `200` even when a query fails.

If a request fails with a CORS error, see [CORS](/docs/guides/deployment/cors.md).

### Caching

See [caching](/docs/guides/deployment/caching.md) before you put a CDN in front of the app.

### Trust proxy headers

App Platform handles HTTPS before requests reach your server, and adds `X-Forwarded-Proto` and `X-Forwarded-Host` headers. Angular [ignores these headers unless you trust them](https://angular.dev/best-practices/security#configuring-trusted-proxy-headers), so canonical links and Open Graph tags can use the wrong URL.

If the runtime logs warn that Angular received one of these headers but `trustProxyHeaders` doesn't allow it:

1. Add a run-time environment variable `NG_TRUST_PROXY_HEADERS` with the header names, for example `x-forwarded-proto`.
2. Check canonical links and Open Graph tags on the deployed app.

### Other topics

- [Deploy an app from a subdirectory of a repository](https://docs.digitalocean.com/products/app-platform/how-to/deploy-from-monorepo/)

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
