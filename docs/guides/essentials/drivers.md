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

A driver reaches your app as an Angular provider. You add the provider of the platform, such as `provideMagentoDriver`, and the provider of each feature's driver, such as `provideDaffProductMagentoDriver`, to your app config. Your components and services then inject the driver by its token, such as `DaffProductDriver`, so they never name the platform. [Setting up drivers](/docs/guides/essentials/drivers.md#setting-up-drivers) shows both steps.

### Driver implementations

Each package defines the drivers that it has, and the [driver compatibility](/docs/guides/platforms/driver-compatibility.md) guide lists the platforms of each package.

Most packages also have an in-memory driver, which returns fake data for development, and a testing driver for unit and integration tests.

The drivers that the Daffodil team maintains are subpackages of their feature domain. For example, `@daffodil/product` contains:

- `@daffodil/product/driver/magento/2.4.7`
- `@daffodil/product/driver/in-memory`
- `@daffodil/product/driver/shopify`

## Setting up drivers

The steps use `@daffodil/product` with Magento, and `https://www.example.com/graphql` as the store's GraphQL endpoint. Use your own package, platform, and endpoint.

1. Install the package that has the driver.

   Install with npm:

   ```bash
   npm install @daffodil/product --save
   ```

   Install with yarn:

   ```bash
   yarn add @daffodil/product
   ```

2. In your app config, add the provider of the platform and the provider of the driver:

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

3. Inject the driver by its token and call it:

   ```ts
   import {
     Component,
     inject,
   } from '@angular/core';

   import {
     DaffProductDriver,
     DaffProductServiceInterface,
   } from '@daffodil/product/driver';

   @Component({
     selector: 'app-product',
     template: '',
   })
   export class ProductComponent {
     private productDriver: DaffProductServiceInterface = inject(DaffProductDriver);

     loadProduct(id: string) {
       return this.productDriver.get(id);
     }
   }
   ```

Upon adding the code, subscribe to `loadProduct` (for example, with the `async` pipe) and take a look at the network requests in your browser. You should see a request to your store's GraphQL endpoint.

## Versioned drivers

Drivers talk to platforms through their APIs, and those APIs change over time. A single version of Daffodil may therefore ship several drivers for the same feature for the same platform, each one targeting a different range of platform versions. Versioned drivers live in subpackages named after the earliest platform version they support:

```bash
@daffodil/customer-order/driver/magento/2.4.5
@daffodil/customer-order/driver/magento/2.4.6
```

Any given driver version supports its own platform version and every later version, up to the next driver version. In the example above, `2.4.5` covers Magento `2.4.5` up to (but not including) `2.4.6`, and `2.4.6` covers Magento `2.4.6` and everything after it.

Not every package needs a new driver for every platform release, so the set of driver versions is different from package to package. A package with only one driver for a platform (like [Shopify](https://github.com/graycoreio/daffodil/tree/develop/libs/navigation/driver/shopify)) doesn't use a version subpackage at all.

### Pinning a driver version

You can import a specific driver version directly:

```ts
import { provideDaffCustomerOrderMagentoDriver } from '@daffodil/customer-order/driver/magento/2.4.6';
```

Pinning a driver **doesn't pin its types**. A pinned driver still takes the types of the platform's schema from the platform version in your build configuration. For example, the Magento driver of `@daffodil/cart` reads its types from [`@daffodil/platform-types-magento`](/libs/platform-types-magento/README.md#the-types-that-the-drivers-use), and without a platform version, it is typed against the oldest version of Magento that Adobe supports. As a result, on a newer version of Magento, your code that reads Magento's responses may not type check against the driver. To avoid this, set `drivers` as shown in [builders](/docs/guides/essentials/drivers.md#builders), even if you pin every driver.

Pinning also makes upgrades your responsibility. Say your Magento store moves from `2.4.7-p10` to `2.4.7-p11` and that release breaks an API that Daffodil uses. When you go to upgrade your frontend in lock-step with Magento, you would need to work out:

1. Where you use Daffodil drivers in your app.
2. Whether or not the Daffodil packages you use have a driver that targets the new platform version.
3. Which "driver version subpackage" of those Daffodil packages each of those imports should now point to.

Needless to say, this process is tedious, annoying, and will likely lead to errors when upgrading platform versions. That's why we created automatically versioned drivers.

### Automatically versioned drivers

Automatically versioned drivers handle this for you. With this feature, you tell Daffodil which platform version your app targets, and at build time we pick the matching driver version for every package.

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

For example, if a package ships `2.4.5` and `2.4.6` drivers:

| Platform version | Selected driver |
| ---------------- | --------------- |
| `2.4.5`          | `2.4.5`         |
| `2.4.5-p3`       | `2.4.5`         |
| `2.4.7-p11`      | `2.4.6`         |
| `2.4.4`          | none (warning)  |

In the last row, both drivers are newer than Magento `2.4.4`, so Daffodil selects no driver for the package and the build logs a warning like:

```bash
# No supported magento version found for @daffodil/customer-order. Supported versions are 2.4.5,2.4.6
```

> [!WARNING]
> The build still succeeds after this warning. The `auto` import of that package then has no driver behind it, and the feature doesn't work in your storefront.

#### Builders

Daffodil performs this selection in a set of Angular builders from `@daffodil/commerce`. Use `@daffodil/commerce:application` for your `build` target and set your platform version in its `drivers` option:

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

Your `serve`, `test`, and `extract-i18n` targets need the matching Daffodil builders, and TypeScript tools such as `tsc` and your editor need the sync builder. The [workspace configuration](/docs/guides/developer-tools/workspace-configuration.md) guide shows how to set up each one.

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
