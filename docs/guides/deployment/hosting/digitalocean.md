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
npx ng add @daffodil/commerce
```

Answer the `ng add` prompts. See [getting started](/docs/guides/getting-started.md) for more about these steps.

| Prompt | Answer |
| --- | --- |
| **Is this a new Angular project?** | Yes |
| **Which driver do you want to use?** | **Demo (Swapping between drivers)** |

### Check the app locally

1. Start the app with `npm start`.
2. Open `http://localhost:4200`, and confirm that the home page and sample products appear.
3. Stop the server with `Ctrl+C`.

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
4. Stop the server with `Ctrl+C`.

## Create the App Platform app

Commit the app, including `package-lock.json`, and push it to your Git provider. Don't commit `node_modules` or `dist`.

### Add the web service

In DigitalOcean, choose **Create**, then **App Platform**. Connect the repository, select the branch to deploy, and configure the component with these settings. See [creating apps](https://docs.digitalocean.com/products/app-platform/how-to/create-apps/).

| Setting | Value |
| --- | --- |
| Source directory | `/` |
| Resource type | Web Service |
| Build command | `npm run build` |
| Run command | `npm run start:ssr` |
| Public HTTP port | `8080` |
| HTTP route | `/` |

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

### Create the app

1. Select a region and size, then create the app.
2. In the build logs, check that the build finishes.
3. In the runtime logs, check that the server is listening on port `8080`.

If the build succeeds but the health check fails, check the run command, `PORT`, and the public HTTP port.

## Verify the deployment

Open the `https://<app-name>.ondigitalocean.app` URL from the app's overview:

1. Request `/healthz`, and confirm that it returns `ok`.
2. Open the home page, and confirm that products and images load.

### Use your own domain

1. Add the domain in [App Platform's domain settings](https://docs.digitalocean.com/products/app-platform/how-to/manage-domains/).
2. Add it to `NG_ALLOWED_HOSTS`, for example `${APP_DOMAIN},www.example.com`.
3. Redirect the `ondigitalocean.app` domain to your own, so search engines don't index both. Add a redirect rule that matches `${STARTER_DOMAIN}` to the app spec. The domain settings page shows an example.

> [!NOTE]
> `${APP_DOMAIN}` always holds the primary domain. If you make your own domain primary, `${APP_DOMAIN}` changes to it, and the `ondigitalocean.app` URL returns `400 Bad Request`.

## Adapt the setup to your storefront

### An app in a subdirectory

If your app is in a subdirectory, such as `frontend/my-project`, set the source directory to that path, so the build uses that app's `package.json` and lockfile. Files outside the source directory aren't available to the build. See [deploying from monorepos](https://docs.digitalocean.com/products/app-platform/how-to/deploy-from-monorepo/).

### Connect a commerce backend

App Platform only hosts the storefront. Your commerce backend, such as Magento or Shopify, runs elsewhere. The [driver](/docs/guides/essentials/drivers.md) calls its API. To set the driver's URL, see your platform's guide: [Magento](/docs/guides/platforms/magento.md#point-the-driver-at-production), [Mage-OS](/docs/guides/platforms/mage-os.md#point-the-driver-at-production), or [Shopify](/docs/guides/platforms/shopify.md#point-the-driver-at-your-store).

| Approach | How |
| --- | --- |
| Call the commerce backend directly | Configure the driver with the commerce backend's absolute HTTPS URL. Allow your App Platform domains in the commerce backend's CORS settings. |
| Proxy from the storefront's server | Proxy the API path, such as `/graphql`, in `src/server.ts` before the Angular request handler. See [proxy from the Node.js server](/docs/guides/deployment/cors.md#proxy-from-the-nodejs-server). |

See [CORS](/docs/guides/deployment/cors.md) to choose between them. With a proxy, point the driver at `/graphql` in the browser, and straight at the commerce backend on the server. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

A home page that renders doesn't prove that the commerce backend works. In a test environment:

1. Open a product page on the deployed app.
2. In the browser's network tab, confirm that the driver's requests succeed.
3. Sign in, and add an item to the cart.

### Use environment variables in the browser

Environment variables you set in App Platform reach the build and the Node.js server, not code that runs in the browser. To use a value in the browser, write it into the app during the build. Keep private credentials out of the browser bundle.

### Caching

See [caching](/docs/guides/deployment/caching.md) before you put a CDN in front of the app.

### Absolute URLs

App Platform handles HTTPS before requests reach your server, and adds `X-Forwarded-Proto` and `X-Forwarded-Host` headers. Angular ignores these headers unless you trust them, so canonical links and Open Graph tags can use the wrong URL.

If the runtime logs warn that Angular received one of these headers but `trustProxyHeaders` doesn't allow it:

1. Add a run-time environment variable `NG_TRUST_PROXY_HEADERS` with the header names, for example `x-forwarded-proto`.
2. Check canonical links and Open Graph tags on the deployed app.

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
