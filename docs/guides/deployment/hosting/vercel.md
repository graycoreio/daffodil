# Vercel

This guide covers what a Daffodil storefront with server-side rendering (SSR) needs to run on [Vercel](https://vercel.com/).

Vercel's built-in Angular [framework preset](https://vercel.com/docs/builds/configure-a-build#framework-preset) deploys only the browser files, as a static site that serves `index.html` for every route. It doesn't run `src/server.ts`, so the storefront loses SSR. To keep SSR, build the storefront yourself and [deploy with GitHub Actions](#deploy-with-github-actions).

## Prerequisites

- An Angular project with SSR and Daffodil, created with `ng new ... --ssr` and `ng add @daffodil/commerce`. See [getting started](/docs/guides/getting-started.md).
- A Vercel account.

## Set up the Vercel project

Create the project by following [Vercel's getting started guide](https://vercel.com/docs/getting-started-with-vercel). Then, before you deploy, change these in the project's **Settings**:

- Under **Build and Deployment**, set **Framework Preset** to **Other**, turn on the **Override** toggle for **Build Command**, and leave the command empty. The [GitHub Actions deploy](#deploy-with-github-actions) uploads a finished build, so Vercel has nothing to build. See [skip build step](https://vercel.com/docs/builds/configure-a-build#skip-build-step).
- Under **Environment Variables**, select **Enable access to System Environment Variables**. The server code in the next section reads them.
- If you imported a Git repository, disconnect it. Otherwise Vercel deploys a static copy without SSR on every push.

## Allow Vercel's host names

Angular answers requests for host names you haven't allowed with `400 Bad Request`. Vercel sets the deployment's domains in [system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables) at runtime, and preview deployments get a new URL each time.

In `src/server.ts`, replace `const angularApp = new AngularNodeAppEngine();` with:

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

These variables cover the generated deployment URL, the branch URL when Vercel sets it, and one production domain: the shortest custom domain, or the `.vercel.app` domain if you have none. Add every other domain you serve, including the project's `.vercel.app` domain once you add a custom domain, to the `vercelHosts` array, or to `projects.<name>.architect.build.options.security.allowedHosts` in `angular.json`. Angular combines both lists. The `angular.json` list is fixed at build time, so use it only for domains that don't change. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts).

Vercel sets [`X-Forwarded-Host`, `X-Forwarded-Proto`, and `X-Forwarded-For`](https://vercel.com/docs/headers/request-headers) on every request itself, so it's safe to trust them here. Angular ignores these headers unless you trust them, and logs a warning for each one, `Received "x-forwarded-..." header but "trustProxyHeaders" was not set up to allow it`. Without a trusted `X-Forwarded-Proto`, it also builds the request URL with `http://`, so canonical links and Open Graph tags use `http` instead of `https`. `trustProxyHeaders` trusts all three.

Because both options are passed to the constructor, `AngularNodeAppEngine` ignores the `NG_ALLOWED_HOSTS` and `NG_TRUST_PROXY_HEADERS` environment variables. Don't set them in Vercel. Add domains to `vercelHosts` and headers to `trustProxyHeaders` instead.

If every page returns `400 Bad Request`, check that **Enable access to System Environment Variables** is selected and that every domain you use is allowed. The function logs name the host name that Angular rejected.

## Deploy with GitHub Actions

Build the storefront in GitHub Actions and deploy it with the [`graycoreio/github-actions/angular-universal-vercel`](https://github.com/graycoreio/github-actions/tree/main/angular-universal-vercel) action. It deploys the browser files as static files and the server bundle as a Vercel Function that renders every other route. It can also deploy an app without SSR as a static site. The Daffodil team deploys daff.io and the Daffodil demo as static sites with it.

The action deploys the contents of the workspace, so run it in a job whose workspace is your build output (`dist/<project>`, the folder with `browser/` and `server/`). The action's example workflow builds the app in one job, uploads `dist/<project>` as an artifact, and downloads it in the deploy job.

For an SSR storefront, set the action's `ng_version` input to your Angular major version (the major version of `@angular/core` in `package.json`, or run `ng version`) and `ng_ssr_engine` to `AngularNodeAppEngine`. The defaults are `19` and `CommonEngine`, which call an `app()` export that the generated `src/server.ts` doesn't have, so every page fails. See the action's documentation for the workflow and its other inputs.

The action's `vercel_org` and `vercel_project_id` inputs are the team ID and project ID. Run `vercel link` in your project to find them: it writes them to `.vercel/project.json` as `orgId` and `projectId`. For `vercel_token`, create an [access token](https://vercel.com/account/tokens) in your Vercel account settings. Store all three as GitHub Actions secrets.

The action creates a preview deployment unless you set its `prod` input to `true`. New Vercel projects protect every URL except production domains with [Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication), so preview URLs and the deployment URL in the action's `url` output ask you to log in to Vercel. Visitors use your production domain.

The action sends any path with a file extension to the browser files, not to the function. If your backend is Magento or Mage-OS, it adds a `.html` suffix to product and category URLs by default, so pages such as `/bag.html` return 404 when you open them directly. Set **Product URL Suffix** and **Category URL Suffix** to empty in the Magento admin, under **Stores > Configuration > Catalog > Catalog > Search Engine Optimization**. This changes your product and category URLs, so links to the old ones stop working.

## Caching

Vercel's CDN caches static files automatically. It caches SSR responses only when they set a shared cache lifetime, such as `s-maxage` in `Cache-Control`. Unless you also send `CDN-Cache-Control`, it removes `s-maxage` and `stale-while-revalidate` before the response reaches the browser. It doesn't cache responses that set cookies or requests that send an `Authorization` header. See [Vercel's CDN cache documentation](https://vercel.com/docs/caching/cdn-cache).

To cache catalog pages, set the header per route. See [caching](/docs/guides/deployment/caching.md#set-cache-headers-per-route). If your storefront uses the in-memory driver (the **In-Memory** option in `ng add @daffodil/commerce`, or the **Demo** option with **In-Memory Driver** selected), don't cache its pages. It generates new sample data each time the app starts, so cached pages can link to products that no longer exist. Each Vercel Function instance also generates its own data, so even uncached pages can disagree between requests. Use a real backend for anything beyond a quick test.

## Connect a commerce backend

Vercel only hosts the storefront. Your commerce backend, such as Magento or Shopify, runs elsewhere, and the browser has to reach its API. The driver is the part of Daffodil that calls that API. To set its URL, see your platform's guide: [Magento](/docs/guides/platforms/magento.md#point-the-driver-at-production), [Mage-OS](/docs/guides/platforms/mage-os.md#point-the-driver-at-production), or [Shopify](/docs/guides/platforms/shopify.md#point-the-driver-at-your-store). See [drivers](/docs/guides/essentials/drivers.md) for how drivers work.

Use one of these approaches:

- Configure the driver with the backend's absolute HTTPS URL, and allow your Vercel domains in the backend's CORS settings.
- Proxy the backend's API path, such as `/graphql`, in `src/server.ts` before the Angular request handler, so the browser calls it on your storefront's domain. See [proxy from the Node.js server](/docs/guides/deployment/cors.md#proxy-from-the-nodejs-server). The proxy runs in the same Vercel Function as SSR, so every API request is a function invocation.

See [CORS](/docs/guides/deployment/cors.md) to choose between them. With a proxy, use `isPlatformServer` to point the driver straight at the backend during SSR. See [use different URLs on the server and in the browser](/docs/guides/deployment/cors.md#use-different-urls-on-the-server-and-in-the-browser).

## Get help

If you run into a problem that this guide doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
