# @daffodil/commerce

`@daffodil/commerce` sets up a new Angular app as a Daffodil storefront. It also provides builders that select Daffodil driver versions for your platform version.

## Installation

In a new Angular app, run:

```bash
npx ng add @daffodil/commerce
```

For a full walkthrough, see [getting started](/docs/guides/getting-started.md).

> [!NOTE]
> `ng add` only sets up new projects. If you answer no when it asks whether this is a new Angular project, it stops without changing anything.

## Drivers

`ng add` asks which driver to use and configures the app for it:

| Driver    | Configures                                                                                                                       |
| --------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Magento   | The Magento driver, pointed at the MageOS demo store.                                                                            |
| Shopify   | The Shopify driver, pointed at the Daffodil demo store.                                                                          |
| In-Memory | The in-memory driver, which serves sample data from the browser without a backend.                                               |
| Demo      | All of the above, plus a [fakestoreapi.com](https://fakestoreapi.com) driver. You switch between them in the Daffodil dev tools. |

To use your own store, change the driver configuration in `src/app/app.config.ts`. See [drivers](/docs/guides/essentials/drivers.md).

## What it changes

- Adds `@daffodil/core`, `@daffodil/driver`, `@daffodil/product`, `@daffodil/navigation`, `@daffodil/external-router`, and `@daffodil/dev-tools` to `package.json`, and installs them.
- Adds `provideHttpClient` and the providers for the selected driver to `src/app/app.config.ts`.
- Replaces `src/app/app.routes.ts` with routes for a home page, product pages, and a not found page.
- Replaces `src/app/app.ts` and `src/app/app.html`, and adds the storefront's components to `src/app/daff/`.
- Adds a [health check route](/docs/guides/deployment/hosting/docker.md#add-a-health-check-route) at `/healthz` to `src/server.ts`, if the app uses server-side rendering.

## Options

Pass options to skip the prompts:

```bash
npx ng add @daffodil/commerce --driver=magento --is-new-project
```

| Option                | Description                                                         |
| --------------------- | ------------------------------------------------------------------- |
| `--project`           | The project to set up. Defaults to the workspace's default project. |
| `--driver`            | `magento`, `shopify`, `in-memory`, or `demo`.                       |
| `--is-new-project`    | Confirms that the project is new.                                   |
| `--skip-package-json` | Don't change `package.json` or install packages.                    |

## Driver auto versioning

This package also exports builders that [let Angular applications automatically select Daffodil driver versions for the requested platform version](/docs/guides/essentials/drivers.md#automatically-versioned-drivers):

- [`@daffodil/commerce:application`](/docs/guides/developer-tools/workspace-configuration.md#application-builder)
- [`@daffodil/commerce:dev-server`](/docs/guides/developer-tools/workspace-configuration.md#dev-server-builder)
- [`@daffodil/commerce:unit-test`](/docs/guides/developer-tools/workspace-configuration.md#unit-test-builder) (see [Karma](/docs/guides/developer-tools/workspace-configuration.md#karma) for the `karma` runner)
- [`@daffodil/commerce:extract-i18n`](/docs/guides/developer-tools/workspace-configuration.md#i18n-extraction-builder)
- [`@daffodil/commerce:sync`](/docs/guides/developer-tools/workspace-configuration.md#sync-builder)

For Jest and other Vitest setups, it exports [`daffCommerceConditions`](/docs/guides/developer-tools/workspace-configuration.md#tests-outside-the-builders).
