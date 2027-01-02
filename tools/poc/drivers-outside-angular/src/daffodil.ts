// The packages in dist are partially compiled. The compiler finishes the job as they load,
// so it has to load before any of them.
// eslint-disable-next-line import/no-unassigned-import
import '@angular/compiler';

import {
  provideHttpClient,
  withFetch,
} from '@angular/common/http';
import { createApplication } from '@angular/platform-browser';

import { provideMagentoDriver } from '@daffodil/driver/magento/2.4.8';
import {
  DaffProductDriver,
  type DaffProductServiceInterface,
} from '@daffodil/product/driver';
import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/2.4.7';

/**
 * The drivers, for code that isn't Angular.
 */
export interface Daffodil {
  product: DaffProductServiceInterface;
}

export interface DaffodilConfig {
  /**
   * The URL of Magento's GraphQL endpoint.
   */
  magentoUrl: string;
}

/**
 * Creates the drivers. Call it once and share the result, because it holds the Apollo cache.
 *
 * It starts an Angular application that has no component and renders nothing.
 * Only the application's injector is used, to build the drivers.
 */
export const createDaffodil = async ({ magentoUrl }: DaffodilConfig): Promise<Daffodil> => {
  const app = await createApplication({
    providers: [
      provideHttpClient(withFetch()),
      provideMagentoDriver({ uri: magentoUrl }),
      provideDaffProductMagentoDriver(),
    ],
  });

  return {
    product: app.injector.get(DaffProductDriver),
  };
};
