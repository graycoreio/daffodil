---
description: Resolve Magento URLs to routes in your Angular storefront with the @daffodil/external-router Magento drivers, and pick the one for your Magento version.
---

# Magento

This guide provides instructions on how to use various Magento drivers with `@daffodil/external-router`.

## Installation

```bash
npm install @daffodil/external-router --save
```

## Getting started

To use the Magento drivers, you need to import and configure the appropriate modules and services in your Angular application.

Magento's GraphQl API has changed with its various versions, with the most recent versions of Magento supporting the `routes` GraphQl query.

As such, most recent versions of Magento should use the driver version which first introduced support for this: `DaffExternalRouterDriverMagentoModule` from `@daffodil/external-router/driver/magento/2.4.3`.

| Magento Version | Module                                   | Package                                          | SEO Data Support |
| --------------- | ---------------------------------------- | ------------------------------------------------ | ---------------- |
| v2.4.1          | `DaffExternalRouterDriverMagentoModule`  | `@daffodil/external-router/driver/magento/2.4.1` | No               |
| v2.4.2          | `DaffExternalRouterDriverMagentoModule`  | `@daffodil/external-router/driver/magento/2.4.2` | No               |
| v2.4.3+         | `provideDaffExternalRouterMagentoDriver` | `@daffodil/external-router/driver/magento/2.4.3` | Yes              |

## Usage

To use the Magento driver for external router with the latest version of Magento:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { provideExternalRouter } from '@daffodil/external-router';
import { provideDaffExternalRouterMagentoDriver } from '@daffodil/external-router/driver/magento/2.4.3';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideClientHydration(),
    provideExternalRouter(),
    provideDaffExternalRouterMagentoDriver(),
  ],
};
```

## Auto versioning

This driver supports auto versioning and is the recommended way to use the driver. Follow [this guide](/docs/guides/essentials/drivers.md#automatically-versioned-drivers) to set it up and import from `@daffodil/external-router/driver/magento/auto`.
