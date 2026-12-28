---
description: Set up the @daffodil/content Magento driver to load CMS blocks and pages into your Angular storefront, and the Magento module it needs.
---

# Drivers

`@daffodil/content` loads content from a platform through drivers. Set up the drivers of your platform in your app config.

## Magento

The Magento driver loads CMS blocks and CMS pages from Magento's GraphQL API. `provideDaffContentMagentoDriver` provides three drivers:

| Token                         | Loads                                                              |
| ----------------------------- | ------------------------------------------------------------------ |
| `DaffContentDriver`           | CMS blocks                                                         |
| `DaffContentPageHtmlDriver`   | The HTML of a CMS page                                             |
| `DaffContentPageSchemaDriver` | The [content schema](/libs/content/guides/schema.md) of a CMS page |

To set up the drivers, add `provideMagentoDriver` and `provideDaffContentMagentoDriver` to the providers of your app config:

```ts
import { ApplicationConfig } from '@angular/core';

import { provideDaffContentMagentoDriver } from '@daffodil/content/driver/magento/auto';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver({ uri: 'https://www.example.com/graphql' }),
    provideDaffContentMagentoDriver(),
  ],
};
```

> [!NOTE]
> An import from `@daffodil/content/driver/magento/auto` only works when your build sets a Magento version. See [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers). Otherwise, import from a specific version, such as `@daffodil/content/driver/magento/2.4.7`.

### Required Magento module

To load the [content schema](/libs/content/guides/schema.md) of a CMS page, `DaffContentPageSchemaDriver` reads the `content_schema_json` field of `CmsPage`. Magento doesn't have this field. Install [`graycore/magento2-cms-ai-builder`](https://github.com/graycoreio/daffodil/tree/develop/plugins/magento/cms-ai-builder) in your store to add it:

```bash
composer require graycore/magento2-cms-ai-builder
bin/magento module:enable Graycore_CmsAiBuilder
bin/magento setup:upgrade
```

You don't need the module to load CMS blocks or the HTML of a CMS page.

## Usage

Inject a driver with its token and call it directly. The following example loads CMS blocks, the HTML of a CMS page, and the content schema of a CMS page.

```ts
import {
  Component,
  inject,
} from '@angular/core';
import { Observable } from 'rxjs';

import {
  DaffContentBlockCollection,
  DaffContentHtmlPage,
  DaffContentSchemaPage,
} from '@daffodil/content';
import {
  DaffContentDriver,
  DaffContentPageHtmlDriver,
  DaffContentPageHtmlServiceInterface,
  DaffContentPageSchemaDriver,
  DaffContentPageSchemaServiceInterface,
  DaffContentServiceInterface,
} from '@daffodil/content/driver';

@Component({
  selector: 'app-content',
  template: '',
})
export class ContentComponent {
  private contentDriver: DaffContentServiceInterface = inject(DaffContentDriver);
  private pageHtmlDriver: DaffContentPageHtmlServiceInterface = inject(DaffContentPageHtmlDriver);
  private pageSchemaDriver: DaffContentPageSchemaServiceInterface = inject(DaffContentPageSchemaDriver);

  getBlocks(...blockIds: string[]): Observable<DaffContentBlockCollection> {
    return this.contentDriver.getBlocks(...blockIds);
  }

  getHtmlPage(pageId: string): Observable<DaffContentHtmlPage> {
    return this.pageHtmlDriver.get(pageId);
  }

  // Only works with Magento if your store has the required module.
  getSchemaPage(pageId: string): Observable<DaffContentSchemaPage> {
    return this.pageSchemaDriver.get(pageId);
  }
}
```
