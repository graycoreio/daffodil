---
description: Drivers connect your Angular storefront to Magento, Shopify, and other ecommerce platforms. Learn how they work and how to set them up.
---

# Drivers

A driver connects one feature of your Angular storefront, such as the cart or the product catalog, to one ecommerce platform. Your app calls the same TypeScript interface whichever platform is behind it, and the driver handles that platform's API.

## Overview

Each feature of Daffodil defines a service interface, and each driver implements that interface for a platform. Instead of writing platform-specific code throughout your app, you call the interface, and as a result:

- You can switch platforms without changing the code of your app.
- You can develop and test against an in-memory driver before a platform is ready.
- The platform-specific code stays in the driver packages.
- You can use several platforms at once, with a different driver for each feature.

You can see drivers in action in the [demo storefront](https://demo.daff.io).

## Driver architecture

### Service interfaces

Each feature domain (e.g. product, cart, auth) defines a service interface that drivers must implement:

```ts
// Product driver interface
export interface DaffProductServiceInterface<T extends DaffProduct = DaffProduct> {
  getAll(): Observable<T[]>;
  get(productId: T['id']): Observable<DaffProductDriverResponse<T>>;
  getByUrl(url: DaffProduct['url']): Observable<DaffProductDriverResponse<T>>;
}

// Cart driver interface
export interface DaffCartServiceInterface<T extends DaffCart = DaffCart> {
  get(id: T['id']): Observable<DaffDriverResponse<T>>;
  create(): Observable<{id: T['id']}>;
  clear(id: T['id']): Observable<Partial<T>>;
  merge(guestCart: T['id'], customerCart?: T['id']): Observable<DaffDriverResponse<T>>;
}
```

A feature domain corresponds to a package, like `@daffodil/auth` or `@daffodil/cart`.

### Providers

You add drivers to your application with Angular providers. In your app config, you add the provider of the platform and the provider of each feature's driver. For example, the Magento driver of `@daffodil/product`:

```ts
import { ApplicationConfig } from '@angular/core';

import { provideMagentoDriver } from '@daffodil/driver/magento/2.4.7';
import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/2.4.7';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver({ uri: 'https://www.example.com/graphql' }),
    provideDaffProductMagentoDriver(),
  ],
};
```

Your components and services then inject the driver by its token, decoupling your code from the backing platform:

```ts
import {
  Injectable,
  inject,
} from '@angular/core';

import {
  DaffProductDriver,
  DaffProductServiceInterface,
} from '@daffodil/product/driver';

@Injectable({ providedIn: 'root' })
export class ProductLoader {
  private productDriver: DaffProductServiceInterface = inject(DaffProductDriver);
}
```

### Driver implementations

Each package of Daffodil defines the drivers it has available, and the [driver compatibility](/docs/guides/platforms/driver-compatibility.md) guide lists the platforms of each package.

Most packages also have an in-memory driver, which returns fake data for development, and a testing driver for unit and integration tests.

The drivers that the Daffodil team maintains are subpackages of their feature domain. For example, `@daffodil/product` contains:

- `@daffodil/product/driver/magento/2.4.7`
- `@daffodil/product/driver/in-memory`
- `@daffodil/product/driver/shopify`

## Versioned drivers

Drivers talk to platforms through their APIs, and those APIs change over time. A single version of Daffodil may therefore ship several drivers for the same feature for the same platform, each one targeting a different range of platform versions. Versioned drivers live in subpackages named after the earliest platform version they support:

```ts
import { provideDaffCustomerOrderMagentoDriver } from '@daffodil/customer-order/driver/magento/2.4.5';
import { provideDaffCustomerOrderMagentoDriver } from '@daffodil/customer-order/driver/magento/2.4.6';
```

Any given driver version supports its own platform version and every later version, up to the next driver version. In the example above, `2.4.5` covers Magento `2.4.5` up to (but not including) `2.4.6`, and `2.4.6` covers Magento `2.4.6` and everything after it.

However, not every package needs a new driver for every platform release, so the set of driver versions is different from package to package. For example, `@daffodil/product` has a single Magento driver:

```ts
import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/2.4.7';
```

`@daffodil/external-router` has three:

```ts
import { provideDaffExternalRouterMagentoDriver } from '@daffodil/external-router/driver/magento/2.4.1';
import { provideDaffExternalRouterMagentoDriver } from '@daffodil/external-router/driver/magento/2.4.2';
import { provideDaffExternalRouterMagentoDriver } from '@daffodil/external-router/driver/magento/2.4.3';
```

A package with only one driver for a platform (like [Shopify](https://github.com/graycoreio/daffodil/tree/develop/libs/navigation/driver/shopify)) doesn't use a version subpackage at all. For example, the Shopify driver of `@daffodil/navigation`:

```ts
import { provideDaffNavigationShopifyDriver } from '@daffodil/navigation/driver/shopify';
```

### Pinning a driver version

You can import a specific driver version directly:

```ts
import { provideDaffCustomerOrderMagentoDriver } from '@daffodil/customer-order/driver/magento/2.4.6';
```

Pinning a driver **doesn't tell Daffodil which version of the platform your store runs.** This version [is set in the `drivers` option of your `@daffodil/commerce:application` or `@daffodil/commerce:sync` builder](/docs/guides/essentials/drivers.md#builders).

For example, `@daffodil/cart/driver/magento/2.4.7` is also the cart driver for Magento `2.4.8` and `2.4.9`. The driver's code is the same for all three.

Pinning also makes upgrades your responsibility. Say your Magento store moves from `2.4.7-p10` to `2.4.7-p11` and that release breaks an API that Daffodil uses. When you go to upgrade your frontend in lock-step with Magento, you would need to work out:

1.  Where you use Daffodil drivers in your app.
2.  Whether or not the Daffodil packages you use have a driver that targets the new platform version.
3.  Which "driver version subpackage" of those Daffodil packages each of those imports should now point to.

Needless to say, this process is tedious, annoying, and will likely lead to errors when upgrading platform versions. That's why we created automatically versioned drivers.

### Automatically versioned drivers

Automatically versioned drivers handle the process of selecting which driver version is appropriate for you platform version for you. With this feature, you tell Daffodil which platform version your app targets, and at build time we pick the matching driver version for every package that supports auto-drivers.

To use them, import each driver from its `auto` subpackage instead of a specific version. In an existing codebase, that means replacing the version in each import:

```diff
- import { provideDaffCustomerOrderMagentoDriver } from '@daffodil/customer-order/driver/magento/2.4.7';
+ import { provideDaffCustomerOrderMagentoDriver } from '@daffodil/customer-order/driver/magento/auto';
```

An `auto` import **doesn't point at any driver on its own**. You also need to set your platform version in your build configuration, as shown in the [builders](/docs/guides/essentials/drivers.md#builders) section. At build time, Daffodil reads the driver versions in each installed package, selects one for the platform version you chose, and resolves every `auto` import for it, so only the selected versions end up in your bundle.

#### How a version is selected

For each package, Daffodil picks:

1. The driver version that exactly matches your platform version, if there is one.
2. Otherwise, the closest driver version that is older than your platform version.

For example, say a package has two Magento drivers, `2.4.5` and `2.4.6`:

| Your store runs | Daffodil selects | Why                                                                  |
| --------------- | ---------------- | -------------------------------------------------------------------- |
| `2.4.5`         | `2.4.5`          | There is a `2.4.5` driver.                                           |
| `2.4.5-p3`      | `2.4.5`          | There is no `2.4.5-p3` driver, and `2.4.5` is the closest older one. |
| `2.4.6`         | `2.4.6`          | There is a `2.4.6` driver.                                           |
| `2.4.7-p11`     | `2.4.6`          | There is no `2.4.7` driver, and `2.4.6` is the closest older one.    |

#### What happens if a platform version isn't supported?

Typically, a package doesn't support your platform version when all of its drivers are newer than it. With the `2.4.5` and `2.4.6` drivers above, that is a store on Magento `2.4.4`. Daffodil then selects no driver for the package, and the build logs a warning like:

```bash
# No supported magento version found for @daffodil/customer-order. Supported versions are 2.4.5,2.4.6
```

The build then **fails**, because the `auto` import of that package has no driver behind it. You will see an error like `has no exported member 'provideDaffCustomerOrderMagentoDriver'`.

#### What happens if a new platform version is incompatible and there is no new driver?

Daffodil can't know that a platform release broke an API until there is a driver for it. Until then, it selects the closest older driver, as it does for any other version, and the build **succeeds without a warning**. With the `2.4.5` and `2.4.6` drivers above, a store that moves to Magento `2.4.8` still gets the `2.4.6` driver.

The driver then calls an API that it wasn't written for, so the feature can fail while your storefront runs, for example with an error in a response from the platform.

To fix it, either upgrade Daffodil to a version that has a driver for your platform version or, if there isn't one yet, please [open an issue](https://github.com/graycoreio/daffodil/issues/new/choose) or [contribute a driver](https://github.com/graycoreio/daffodil/blob/develop/CONTRIBUTING.md).

#### Builders

Daffodil performs this automatic version selection in a [set of Angular builders](/docs/guides/developer-tools/workspace-configuration.md#builders) from `@daffodil/commerce`. Use [`@daffodil/commerce:application`](/docs/guides/developer-tools/workspace-configuration.md#application-builder) for your `build` target and set your platform version in its `drivers` option:

```json
{
  "architect": {
    "build": {
      "builder": "@daffodil/commerce:application",
      "options": {
        "drivers": {
          "magento": "2.4.7-p11"
        }
      }
    }
  }
}
```

Your [`serve`](/docs/guides/developer-tools/workspace-configuration.md#dev-server-builder), [`test`](/docs/guides/developer-tools/workspace-configuration.md#unit-test-builder), and [`extract-i18n`](/docs/guides/developer-tools/workspace-configuration.md#i18n-extraction-builder) targets need the matching Daffodil builders, and TypeScript tools such as `tsc` and your editor need the [sync builder](/docs/guides/developer-tools/workspace-configuration.md#sync-builder).

### Custom drivers

Driver packages outside of Daffodil, whether your own or from a third party, can use auto versioning too. The package needs to:

1. Put each driver version in its own entry point, e.g. `@myorg/mypackage/driver/magento/2.4.6`.
2. Add a `driver/<platform>/auto` entry point, which is the import path that your app uses.
3. In its `package.json`, add an `exports` entry for `./driver/<platform>/auto` with one condition per driver version, named `<package>-<platform>-<version>`.

Then, in your app, add the path of the package to the builder's `packages` option. Daffodil's own packages are always included, so you only need to list your own and third-party packages:

```json
{
  "builder": "@daffodil/commerce:application",
  "options": {
    "drivers": {
      "magento": "2.4.7-p11"
    },
    "packages": ["node_modules/@myorg/mypackage"]
  }
}
```

> [!WARNING]
> Only list specific packages that you trust in `packages`. Never use a broad glob such as `**` or `@*/**` that covers all of `node_modules`. Every package that matches can add build conditions, and those conditions change which files the bundler resolves for imports across your whole app. As a result, a broad glob lets any installed dependency, including transitive dependencies that you have never reviewed, decide what code ends up in your production bundle.

## Best practices

### Single driver per domain

Generally, you only use one driver per domain (e.g. product or cart), and the same platform across all of your domains, because that avoids conflicts between them. This isn't mandatory, and the [driver switching demo](https://demo.daff.io) has multi-platform examples.

### Environment-based configuration

You can choose a driver per environment with your environment files. For example, use the in-memory driver in development and the Magento driver in production:

```ts
import {
  ApplicationConfig,
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import { provideDaffProductInMemoryDriver } from '@daffodil/product/driver/in-memory';
import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/2.4.7';

import { environment } from '../environments/environment';

const driverProviders: Array<Provider | EnvironmentProviders> = environment.production
  ? provideDaffProductMagentoDriver()
  : provideDaffProductInMemoryDriver();

export const appConfig: ApplicationConfig = {
  providers: [
    ...driverProviders,
    // other providers
  ],
};
```

## Contributing

We strongly encourage you to contribute new drivers or improve existing ones. If there's a platform that you would like to see supported, please [open an issue](https://github.com/graycoreio/daffodil/issues/new/choose). If you're willing to contribute a driver, the [contributing guidelines](https://github.com/graycoreio/daffodil/blob/develop/CONTRIBUTING.md) explain how.
