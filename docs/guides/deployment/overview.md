---
description: Deploy a Daffodil storefront like any Angular app. Choose how pages render, check the pre-deployment checklist, and pick a hosting guide.
---

# Overview

A Daffodil storefront is an Angular application, so you can deploy it like any other Angular app. This guide explains the decisions that are specific to a storefront, and provides guides for deploying to several hosting platforms.

## What you deploy

As with any Angular app, you deploy the output of `ng build`. Depending upon how you configure your build, it writes the your app to `dist/<project-name>/` with two folders:

- `browser/` holds the static files that run in the browser: JavaScript, CSS, images, and, for prerendered routes, HTML.
- `server/` holds the server bundle, if the app uses server-side rendering (SSR). It renders pages on request.

## Choose how pages render

Angular can render your storefront in one of three ways. You can even mix them in the same app. Angular's [server and hybrid rendering guide](https://angular.dev/guide/ssr) explains each mode in detail.

| Mode                | When the HTML is created              | Needs a running server | Good for                                                  |
| ------------------- | ------------------------------------- | ---------------------- | --------------------------------------------------------- |
| Server-side render  | On each request                       | Yes                    | Pages whose data changes too often to rebuild, and products that aren't prerendered |
| Prerender           | At build time                         | No                     | CMS pages, category pages, and your most visited products |
| Client-side render  | In the browser                        | No                     | Cart, checkout, and account pages                         |

Render as many pages as you can before they reach the browser, so that search engines and link previews see the content without running JavaScript. See the [server rendering guide](/docs/guides/deployment/rendering.md) for how to set this up.

### Prerender where you can

We recommend prerendering as many pages as you can. A prerendered page is a static file, so serving it costs about the same as serving an image:

- **No rendering per request.** A server-rendered page runs your app on a server for every visit that the cache misses. A prerendered page was rendered once, at build time.
- **Less backend load.** Each server render calls your platform's API. A prerendered page fetched its data during the build, so a traffic spike on that page doesn't turn into a spike of server renders and API calls.
- **Cheaper hosting.** Static files can be served from a CDN or static host, which usually costs far less than running servers or functions sized for peak traffic.
- **Faster pages.** The CDN returns the HTML right away, with no render time.

Prerendered pages only change when you rebuild. Use server-side rendering for pages whose data changes too often to rebuild, or that are too many to build. Most storefronts prerender their CMS pages, some category pages, and their most visited products, and render the rest on the server. Prerendering helps most when your prices and product content rarely change.

## Pre-deployment checklist

Check the following before you deploy:

- **Driver configuration.** Point your driver at your production backend.
- **Private credentials.** Keep private credentials out of the browser bundle. Anything in browser JavaScript is public.
- **Allowed hosts.** As a security precaution, Angular's SSR server only renders requests for host names you allow. See [allowed hosts](/docs/guides/deployment/rendering.md#allowed-hosts) and Angular's [guide to preventing server-side request forgery](https://angular.dev/best-practices/security#preventing-server-side-request-forgery-ssrf).
- **Cross-origin requests.** If the browser calls your backend on another origin, the backend has to allow it. See [CORS](/docs/guides/deployment/cors.md).

## Host guides

- [Docker](/docs/guides/deployment/hosting/docker.md): Build a container image that runs anywhere containers run.
- [Kubernetes](/docs/guides/deployment/hosting/kubernetes.md): Run the container image in a Kubernetes cluster.
- [Vercel](/docs/guides/deployment/hosting/vercel.md): Run SSR as a Vercel Function, deployed with a GitHub Action.
- [Netlify](/docs/guides/deployment/hosting/netlify.md): Deploy with the Netlify Angular Runtime.
- [DigitalOcean](/docs/guides/deployment/hosting/digitalocean.md): Run the Node.js server as a managed web service.

Your platform can change how you deploy. For example, we *strongly* recommend running Magento storefronts next to Magento in Kubernetes. See the guide for your platform:

- [Magento](/docs/guides/platforms/magento.md#deploy-with-magento)
- [Mage-OS](/docs/guides/platforms/mage-os.md#deploy-with-mage-os)
- [Shopify](/docs/guides/platforms/shopify.md#deploy-with-shopify)
