# Docker

This guide packages a Daffodil storefront with server-side rendering (SSR) into a Docker image. The image runs the storefront's Node.js server, so you can run it on any platform that runs containers, including [Kubernetes](/docs/guides/deployment/hosting/kubernetes.md).

## Prerequisites

- An Angular app with SSR and Daffodil. To create one, follow [getting started](/docs/guides/getting-started.md).
- [Docker](https://docs.docker.com/get-started/get-docker/).
- The setup in [server-side rendering and prerendering](/docs/guides/deployment/rendering.md): server route render modes and allowed hosts.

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
3. The final stage copies the build output and the production dependencies, and runs the server as the unprivileged `node` user.

`npm run build` also prerenders pages. A prerendered page that fetches data calls your commerce backend from the `build` stage, where `localhost` is the build container, not your machine. If the build can't reach your commerce backend, render those pages with `RenderMode.Server` instead. See [rendering modes](/docs/guides/deployment/rendering.md#rendering-modes) and [connect a commerce backend](#connect-a-commerce-backend).

`NODE_VERSION` defaults to the current Node.js LTS release. If your Angular version doesn't support that release (see Angular's [version compatibility](https://angular.dev/reference/versions)), pass another one with `--build-arg NODE_VERSION=<version>`, for example `22`.

The Dockerfile uses npm. If you use another package manager, change the install commands and the lockfile name.

The `HEALTHCHECK` options check the server every 2 seconds while it starts, instead of waiting 30 seconds for the first check. `--start-interval` needs Docker Engine 25 or later. The health check calls the `/healthz` route. See [add a health check route](#add-a-health-check-route).

The final image doesn't contain your source code, development dependencies, or the Angular CLI.

Create a `.dockerignore` file next to the `Dockerfile`, so that local build output, dependencies, and secrets don't end up in the build:

```text
node_modules
dist
.angular
.git
.env*
```

## Add a health check route

The `HEALTHCHECK` calls the `/healthz` route that `ng add @daffodil/commerce` adds to `src/server.ts`. To check that you have it, search `src/server.ts` for `/healthz`. If `ng add` can't add the route, it prints `Could not add a /healthz route`. If you added Daffodil with an older version of `ng add`, the route may also be missing.

Without the route, the health check fails, and the container stays `unhealthy`. If you run Varnish with Docker Compose (see [add Varnish](#add-varnish)), Compose never starts it. To add the route yourself, put it before the `app.use` that calls `angularApp.handle`:

```ts
app.get('/healthz', (_req, res) => {
	res.set('Cache-Control', 'no-store').send('ok');
});
```

The route runs before the Angular request handler, so health checks work whatever host name they use.

## Build and run the image

The URLs your driver calls, in the browser and on the server, are compiled into the image. Set them before you build. See [connect a commerce backend](#connect-a-commerce-backend).

Build the app locally first, and fix any compilation or budget errors before you build the image. Errors are easier to read outside Docker.

```bash
npm run build
```

If the build fails with a budget error and your app started from the demo that `ng add` installs, raise the budget. The demo is larger than the default bundle budget of a new Angular app. In `angular.json`, under `projects.my-project.architect.build.configurations.production.budgets`, change the entry with `"type": "initial"`:

```json
{
	"type": "initial",
	"maximumWarning": "2MB",
	"maximumError": "3MB"
}
```

Build the image:

```bash
docker build -t my-storefront .
```

Run it, and pass the host names you'll use to reach it in `NG_ALLOWED_HOSTS`:

```bash
docker run --rm -p 4000:4000 -e NG_ALLOWED_HOSTS=localhost my-storefront
```

`NG_ALLOWED_HOSTS` adds to the hosts in `angular.json`, so you don't have to rebuild the image to change host names. Use it for hosts that differ per environment, such as `localhost` for local testing or a staging domain. Don't include `localhost` in production.

Open `http://localhost:4000`. If the page returns `400 Bad Request`, the host in your browser's address bar isn't in the allowed hosts. `localhost` and `127.0.0.1` are different hosts. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

## Configure the container

| Variable                 | Purpose                                                                                                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                   | The port the server listens on. The image sets it to `4000`.                                                                                                                                         |
| `NG_ALLOWED_HOSTS`       | Comma-separated host names that the server renders pages for, in addition to those in `angular.json`.                                                                                                |
| `NG_TRUST_PROXY_HEADERS` | Comma-separated proxy headers to trust, such as `x-forwarded-host,x-forwarded-proto`, when a load balancer or proxy runs in front of the container. The forwarded host must also be an allowed host. |

These variables are read when the server starts, so host names and proxy headers are runtime settings. The backend URL of your Daffodil [driver](/docs/guides/essentials/drivers.md), the part that calls your commerce backend's API, is compiled into the app, so it's a build-time setting. Build one image per environment.

To use a different backend URL per environment, create environment files with `ng generate environments`, and add a build configuration for each environment in `angular.json`, such as `staging`. See Angular's [guide to configuring application environments](https://angular.dev/tools/cli/environments). Then pass the configuration name when you build the image:

```bash
docker build --build-arg CONFIGURATION=staging -t my-storefront:staging .
```

## Connect a commerce backend

The container only runs the storefront. Your commerce backend, such as Magento or Shopify, runs elsewhere, and the browser has to reach its API. The driver is the part of Daffodil that calls that API. To set its URL, see your platform's guide: [Magento](/docs/guides/platforms/magento.md#point-the-driver-at-production), [Mage-OS](/docs/guides/platforms/mage-os.md#point-the-driver-at-production), or [Shopify](/docs/guides/platforms/shopify.md#point-the-driver-at-your-store). See [drivers](/docs/guides/essentials/drivers.md) for how drivers work.

Use one of these approaches:

- Configure the driver with the backend's absolute HTTPS URL, and allow your storefront's domains in the backend's CORS settings.
- Proxy the backend's API path, such as `/graphql`, in `src/server.ts` before the Angular request handler, so the browser calls it on your storefront's domain. See [proxy from the Node.js server](/docs/guides/deployment/cors.md#proxy-from-the-nodejs-server).

See [CORS](/docs/guides/deployment/cors.md) to choose between them. With a proxy, use `isPlatformServer` to point the driver straight at the backend during SSR. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

During server-side rendering, the storefront's server also calls the backend, from inside the container. There, `localhost` is the container itself, not your machine. If you test against a backend on your own machine, use a host name that reaches it from the container:

- On Docker Desktop, use `host.docker.internal`.
- On Linux, add `--add-host=host.docker.internal:host-gateway` to `docker run`, or the same entry under `extra_hosts` in Compose. Then use `host.docker.internal`.
- If the backend runs as a service in the same Compose file, use the service's name, such as `http://magento/graphql`.

These host names only work inside containers, not in the browser. Use them for the server's URL, and give the browser a URL it can reach. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

## Add Varnish

To cache pages in front of the storefront, run [Varnish](https://varnish-cache.org/) as a second container. Save the Varnish configuration (VCL) from the [caching guide](/docs/guides/deployment/caching.md#put-varnish-in-front-of-the-storefront) as `default.vcl`, and create a `compose.yaml`:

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

Varnish adds an `X-Forwarded-For` header to every request it forwards. `NG_TRUST_PROXY_HEADERS` lets the storefront accept it. Without it, the storefront logs a `Received "x-forwarded-for" header but "trustProxyHeaders" was not set up to allow it` warning on every server-rendered page.

Start both containers:

```bash
docker compose up --build
```

Compose starts Varnish once the storefront's health check passes. Open `http://localhost:8080`. Varnish forwards the request to the `storefront` service, which the VCL names as its backend. Check the `Age` response header on a second request to see whether Varnish served the page from its cache.

Angular's server doesn't set a `Cache-Control` header on rendered pages. Without one, Varnish caches a server-rendered page for its default lifetime of 2 minutes. The VCL also lets Varnish serve a stale page for up to a day after that while it fetches a fresh copy. Set a `Cache-Control` header on every route; see [set cache headers per route](/docs/guides/deployment/caching.md#set-cache-headers-per-route).

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
