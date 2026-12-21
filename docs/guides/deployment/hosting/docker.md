---
description: Package an Angular storefront with server-side rendering into a Docker image that runs on any container platform, with a health check and Varnish.
---

# Docker

This guide packages a Daffodil storefront with server-side rendering (SSR) into a Docker image. The image runs the storefront's Node.js server, so you can run it on any platform that runs containers, including [Kubernetes](/docs/guides/deployment/hosting/kubernetes.md).

## Prerequisites

- An Angular app with SSR and Daffodil. To create one, follow [getting started](/docs/guides/getting-started.md).
- [Docker](https://docs.docker.com/get-started/get-docker/).
- The setup in the [server rendering guide](/docs/guides/deployment/rendering.md): server route render modes and allowed hosts.

The examples use a project named `my-project`. Replace it with your project's name, which is also the folder that `ng build` creates under `dist/`. See [what you deploy](/docs/guides/deployment/overview.md#what-you-deploy).

## Write the Dockerfile

Create a `Dockerfile` next to `package.json`:

```dockerfile
# syntax=docker/dockerfile:1

ARG NODE_VERSION=lts

FROM node:${NODE_VERSION}-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG CONFIGURATION=production
RUN npm run build -- --configuration=${CONFIGURATION}

FROM node:${NODE_VERSION}-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:${NODE_VERSION}-slim
ENV NODE_ENV=production
ENV PORT=4000
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist/my-project ./dist/my-project
USER node
EXPOSE 4000
HEALTHCHECK --start-period=10s --start-interval=2s CMD node -e "fetch('http://localhost:' + process.env.PORT + '/healthz').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"
CMD ["node", "dist/my-project/server/server.mjs"]
```

The Dockerfile has three stages:

1. `build` installs every dependency and builds the app with the build configuration in `CONFIGURATION`, which defaults to `production`.
2. `dependencies` installs only production dependencies.
3. The final stage copies the build output and the production dependencies, and runs the server as the unprivileged `node` user. It doesn't contain your source code, development dependencies, or the Angular CLI.

> [!IMPORTANT]
> `npm run build` also prerenders pages, from inside the `build` stage. There, `localhost` is the build container, not your machine. If the build can't reach your commerce backend, render pages that fetch data with `RenderMode.Server`. See [rendering modes](/docs/guides/deployment/rendering.md#rendering-modes) and [connect a commerce backend](#connect-a-commerce-backend).

### Change the defaults

| Default | How to change it |
| --- | --- |
| Node.js version: the current LTS release | If your Angular version doesn't support it (see Angular's [version compatibility](https://angular.dev/reference/versions)), pass another with `--build-arg NODE_VERSION=<version>`, for example `22`. |
| Package manager: npm | Change the install commands and the lockfile name. |
| Health check: every 2 seconds while the server starts | `--start-interval` needs Docker Engine 25 or later. Remove it to use Docker's default of 30 seconds. The check calls the `/healthz` route. See [add a health check route](#add-a-health-check-route). |

### Ignore local files

Create a `.dockerignore` file next to the `Dockerfile`, so that local build output, dependencies, and secrets don't end up in the build:

```text
node_modules
dist
.angular
.git
.env*
```

## Add a health check route

The `HEALTHCHECK` calls the `/healthz` route that `ng add @daffodil/commerce` adds to `src/server.ts`. To check that you have it, search `src/server.ts` for `/healthz`. The route may be missing if `ng add` printed `Could not add a /healthz route`, or if you added Daffodil with an older version of `ng add`.

Without the route, the container stays `unhealthy`, and Docker Compose never starts [Varnish](#add-varnish).

The following example adds the route. Put it before the `app.use` that calls `angularApp.handle`, so that health checks work whatever host name they use:

```ts
app.get('/healthz', (_req, res) => {
  res.set('Cache-Control', 'no-store').send('ok');
});
```

## Connect a commerce backend

The container only runs the storefront. Your commerce backend, such as Magento or Shopify, runs elsewhere. The [driver](/docs/guides/essentials/drivers.md) calls its API. To set the driver's URL, see your platform's guide: [Magento](/docs/guides/platforms/magento.md#point-the-driver-at-production), [Mage-OS](/docs/guides/platforms/mage-os.md#point-the-driver-at-production), or [Shopify](/docs/guides/platforms/shopify.md#point-the-driver-at-your-store).

> [!IMPORTANT]
> The driver's URLs are compiled into the image when you build it. Set them before you build.

### Choose how the browser reaches the API

| Approach | How |
| --- | --- |
| Call the commerce backend directly | Configure the driver with the commerce backend's absolute HTTPS URL. Allow your storefront's domains in the commerce backend's CORS settings. |
| Proxy from the storefront's server | Proxy the API path, such as `/graphql`, in `src/server.ts` before the Angular request handler. See [proxy from the Node.js server](/docs/guides/deployment/cors.md#proxy-from-the-nodejs-server). |

See [CORS](/docs/guides/deployment/cors.md) to choose between them.

### Set the server's URL

During server-side rendering, the storefront's server calls the commerce backend from inside the container. With a proxy, point the driver at `/graphql` in the browser, and straight at the commerce backend on the server. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

Inside the container, `localhost` is the container itself, not your machine. To test against a commerce backend outside the container, the server uses one of these URLs:

| Commerce backend runs | URL |
| --- | --- |
| On your machine, with Docker Desktop | `http://host.docker.internal/graphql` |
| On your machine, with Linux | `http://host.docker.internal/graphql`. Also add `--add-host=host.docker.internal:host-gateway` to `docker run`, or the same entry under `extra_hosts` in Compose. |
| As a service in the same Compose file | The service's name, such as `http://magento/graphql` |

These host names only work inside containers. Give the browser a URL it can reach.

## Build and run the image

### Check the build locally

Build the app outside Docker first, and fix any compilation or budget errors. They're easier to read outside Docker.

```bash
npm run build
```

If your app started from the demo that `ng add` installs, the build may fail with a budget error. The demo is larger than a new Angular app's default bundle budget. The following example raises the budget. In `angular.json`, under `projects.my-project.architect.build.configurations.production.budgets`, change the entry with `"type": "initial"`:

```json
{
  "type": "initial",
  "maximumWarning": "2MB",
  "maximumError": "3MB"
}
```

### Build and run

1. Build the image:

   ```bash
   docker build -t my-storefront .
   ```

2. Run it. Pass the host names you'll use to reach it in `NG_ALLOWED_HOSTS`:

   ```bash
   docker run --rm -p 4000:4000 -e NG_ALLOWED_HOSTS=localhost my-storefront
   ```

3. Open `http://localhost:4000`.

If the page returns `400 Bad Request`, the host in your browser's address bar isn't allowed. `localhost` and `127.0.0.1` are different hosts. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

## Configure the container

The container reads these variables when it starts, so you can change them without rebuilding the image:

| Variable | Purpose |
| --- | --- |
| `PORT` | The port the server listens on. The image sets it to `4000`. |
| `NG_ALLOWED_HOSTS` | Comma-separated host names that the server renders pages for, in addition to those in `angular.json`. Use it for hosts that differ per environment, such as a staging domain. Don't include `localhost` in production. |
| `NG_TRUST_PROXY_HEADERS` | Comma-separated proxy headers to trust, such as `x-forwarded-host,x-forwarded-proto`, when a load balancer or proxy runs in front of the container. The forwarded host must also be an allowed host. |

### Use a different commerce backend per environment

The driver's URL is compiled into the image, so build one image per environment:

1. Create environment files with `ng generate environments`. See Angular's [guide to configuring application environments](https://angular.dev/tools/cli/environments).
2. Add a build configuration for each environment in `angular.json`, such as `staging`.
3. Pass the configuration name when you build the image:

   ```bash
   docker build --build-arg CONFIGURATION=staging -t my-storefront:staging .
   ```

## Add Varnish

To cache pages in front of the storefront, run [Varnish](https://varnish-cache.org/) as a second container.

1. Save the Varnish configuration (VCL) from the [caching guide](/docs/guides/deployment/caching.md#put-varnish-in-front-of-the-storefront) as `default.vcl`.
2. Create a `compose.yaml`. The following example runs the storefront and Varnish, and starts Varnish once the storefront's health check passes:

   ```yaml
   services:
     storefront:
       build: .
       environment:
         # For local testing only. Use your real domains in production.
         NG_ALLOWED_HOSTS: localhost
         NG_TRUST_PROXY_HEADERS: x-forwarded-for

     varnish:
       image: varnish:7
       depends_on:
         storefront:
           condition: service_healthy
       ports:
         - '8080:80'
       volumes:
         - ./default.vcl:/etc/varnish/default.vcl:ro
   ```

3. Start both containers:

   ```bash
   docker compose up --build
   ```

4. Open `http://localhost:8080`. On a second request, check the `Age` response header to see whether Varnish served the page from its cache.

Varnish adds an `X-Forwarded-For` header to every request. `NG_TRUST_PROXY_HEADERS` lets the storefront accept it. Without it, the storefront logs a warning on every server-rendered page.

### Set cache headers

Without a `Cache-Control` header, Varnish caches a server-rendered page for 2 minutes. The VCL also lets Varnish serve a stale page for up to a day while it fetches a fresh copy. Set a `Cache-Control` header on every route. See [set cache headers per route](/docs/guides/deployment/caching.md#set-cache-headers-per-route).

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
