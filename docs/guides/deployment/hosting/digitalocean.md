# DigitalOcean

This guide takes you from a new Angular project to the Daffodil demo running as a Node.js web service on [DigitalOcean App Platform](https://docs.digitalocean.com/products/app-platform/), with server-side rendering (SSR). It uses the demo's in-memory driver, so you don't need a commerce backend to complete it.

App Platform builds the app and runs its Node.js server for you. You don't need to create a Droplet or write a Dockerfile. If you connect a commerce backend later, that backend runs separately.

## Prerequisites

- The prerequisites in [getting started](/docs/guides/getting-started.md#prerequisites).
- Git, and a repository on GitHub, GitLab, or Bitbucket.
- A DigitalOcean account that can create App Platform apps. Review the price of the service size you select.

## Create the app

Create an Angular project with SSR and add Daffodil to it. The rest of this guide uses the project name `daffodil-digitalocean` in paths, so use the same name.

```bash
npx @angular/cli@22 new daffodil-digitalocean --ssr --style=scss --routing=true
cd daffodil-digitalocean
npx ng add @daffodil/commerce
```

When `ng add` asks **Is this a new Angular project?**, answer yes. When it asks which driver to use, choose **Demo**. See [getting started](/docs/guides/getting-started.md) for more about these steps.

Start the app with `npm start` and open `http://localhost:4200`. Confirm that the home page and sample products appear, then stop the server with `Ctrl+C`. The demo's driver switcher starts on **In-Memory Driver**, which needs no backend. Leave it on that driver for this guide.

## Set the Node.js version and start command

```bash
npm pkg set "engines.node=$(node -p "process.versions.node.split('.')[0]").x"
npm pkg set 'scripts.start:ssr=node dist/daffodil-digitalocean/server/server.mjs'
npm install --package-lock-only
```

The first command sets `engines.node` in `package.json` to the major version of the Node.js you use locally. App Platform builds and runs the app with that version. Commit `package-lock.json`, and keep only one lockfile. App Platform installs dependencies, builds, and then removes development dependencies, so anything the server needs at run time must be a production dependency. See the [Node.js buildpack documentation](https://docs.digitalocean.com/products/app-platform/reference/buildpacks/nodejs/).

`npm start` stays the development command. App Platform runs `npm run start:ssr`, which starts the built server.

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

## Check the server

Open `src/server.ts`. You don't need to change it. `ng add @daffodil/commerce` added a health check route at `/healthz`, which App Platform uses to tell when the app is ready. The rest of the file is what `ng new` created. It serves static files from `browser/`, renders every other request with `AngularNodeAppEngine`, and listens on the `PORT` environment variable.

`AngularNodeAppEngine` reads the host names it renders for from the `NG_ALLOWED_HOSTS` environment variable. You set it in [create the App Platform app](#create-the-app-platform-app). The environment variable is enough, so you don't need to change `angular.json`. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

## Build and test locally

The demo is larger than the default bundle budget of a new Angular app. In `angular.json`, under `projects.daffodil-digitalocean.architect.build.configurations.production.budgets`, change the entry with `"type": "initial"`:

```json
{
  "type": "initial",
  "maximumWarning": "2MB",
  "maximumError": "3MB"
}
```

Build the app and start the server the same way App Platform will:

```bash
npm run build
PORT=8080 NG_ALLOWED_HOSTS=localhost npm run start:ssr
```

On Windows, set the environment variables with your shell's syntax.

In another terminal, check the server:

```bash
curl -i http://localhost:8080/healthz
curl -I http://localhost:8080/
```

`/healthz` returns `200` with `ok`, and the home page returns `200`. Open `http://localhost:8080` and use **View Page Source** to confirm that the page's visible text is in the HTML. Stop the server with `Ctrl+C`.

## Create the App Platform app

Commit the app, including `package-lock.json`, and push it to your Git provider. Don't commit `node_modules` or `dist`.

In DigitalOcean, choose **Create**, then **App Platform**. Connect the repository, select the branch to deploy, and configure the component as a web service. A static site component can't run the SSR server. See [creating apps](https://docs.digitalocean.com/products/app-platform/how-to/create-apps/).

| Setting                | Value                  |
| ---------------------- | ---------------------- |
| Source directory       | `/`                    |
| Resource type          | Web Service            |
| Build command          | `npm run build`        |
| Run command            | `npm run start:ssr`    |
| Public HTTP port       | `8080`                 |
| HTTP route             | `/`                    |

Don't use `ng serve` as the run command, and don't build in the run command. See [build and run commands](https://docs.digitalocean.com/products/app-platform/how-to/build-run-commands/).

Add these environment variables to the component, with the **Run Time** scope:

| Key                 | Value             |
| ------------------- | ----------------- |
| `PORT`              | `8080`            |
| `NG_ALLOWED_HOSTS`  | `${APP_DOMAIN}`   |
| `NODE_ENV`          | `production`      |

`PORT` must match the **Public HTTP port**. Enter `${APP_DOMAIN}` as written. App Platform replaces it with your app's primary domain, without the protocol. See [App Platform environment variables](https://docs.digitalocean.com/products/app-platform/how-to/use-environment-variables/).

Set the component's HTTP health check path to `/healthz`. If the creation flow doesn't show the setting, change it in the component's settings after you create the app. See [health checks](https://docs.digitalocean.com/products/app-platform/how-to/manage-health-checks/).

Select a region and size, then create the app. In the build logs, check that the build finishes. In the runtime logs, check that the server reports that it's listening on port `8080`. If the build succeeds but the health check fails, check the run command, `PORT`, and the public HTTP port.

## Verify the deployment

Open the `https://<app-name>.ondigitalocean.app` URL from the app's overview:

- Request `/healthz` and confirm that it returns `ok`.
- Open the home page and confirm that products and images load.

To use your own domain, add it in [App Platform's domain settings](https://docs.digitalocean.com/products/app-platform/how-to/manage-domains/), and add it to `NG_ALLOWED_HOSTS`, for example `${APP_DOMAIN},www.example.com`. `${APP_DOMAIN}` always holds the primary domain. If you make your own domain primary, `${APP_DOMAIN}` changes to it, and the `ondigitalocean.app` URL returns `400 Bad Request`.

Redirect the `ondigitalocean.app` domain to your own, so search engines don't index both. To do that, add a redirect rule that matches `${STARTER_DOMAIN}` to the app spec. The domain settings page above shows an example.

## Adapt the setup to your storefront

### An app in a subdirectory

If your app is in a subdirectory, such as `frontend/my-project`, set the source directory to that path, so the build uses that app's `package.json` and lockfile. Files outside the source directory aren't available to the build. See [deploying from monorepos](https://docs.digitalocean.com/products/app-platform/how-to/deploy-from-monorepo/).

### Connect a commerce backend

App Platform only hosts the storefront. Your commerce backend, such as Magento or Shopify, runs elsewhere, and the browser has to reach its API. Use one of these approaches:

- Configure the driver with the backend's absolute HTTPS URL, and allow your App Platform domains in the backend's CORS settings.
- Proxy the backend's API path, such as `/graphql`, in `src/server.ts` before the Angular request handler, so the browser calls it on your storefront's domain.

See [CORS](/docs/guides/deployment/cors.md) to choose between them. With a proxy, use `isPlatformServer` to point the driver straight at the backend during SSR. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

A home page that renders doesn't prove that the backend works. In a test environment, open a product page on the deployed app and confirm in the browser's network tab that the driver's requests succeed. Then sign in and add an item to the cart.

### Configuration

Environment variables you set in App Platform reach the build and the Node.js server, not code that runs in the browser. To use a value in the browser, write it into the app during the build. Keep private credentials out of the browser bundle.

### Caching

See [caching](/docs/guides/deployment/caching.md) before you put a CDN in front of the app.

### Absolute URLs

App Platform terminates HTTPS before requests reach your server. Angular ignores `X-Forwarded-Proto` and `X-Forwarded-Host` headers unless you trust them, so the request URL it sees can differ from the public one. If the runtime logs show a warning that Angular received one of these headers but `trustProxyHeaders` doesn't allow it, add a run-time environment variable `NG_TRUST_PROXY_HEADERS` with the header names, for example `x-forwarded-proto`. Then check canonical links and Open Graph tags on the deployed app.

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
