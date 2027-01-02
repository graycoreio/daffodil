import {
  provideHttpClient,
  withFetch,
} from '@angular/common/http';
import type { ApplicationRef } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import {
  platformServer,
  provideServerRendering,
} from '@angular/platform-server';

import { DaffAuthStorageService } from '@daffodil/auth';
import { withAuth } from '@daffodil/auth/driver/magento/2.4.7';
import { provideMagentoDriver } from '@daffodil/driver/magento/2.4.8';
import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/2.4.7';

const platformRef = platformServer();

export interface DaffodilRequestOptions {
  /**
   * The URL of Magento's GraphQL endpoint.
   */
  magentoUrl: string;
  /**
   * The customer token of the incoming request, if it has one.
   */
  token?: string;
}

/**
 * Creates the Angular application that serves one request.
 * It has no component. Only its injector is used, to get the drivers.
 *
 * Each request needs its own, because the injector holds the Apollo cache and the customer token.
 * Destroy it when the request is done.
 */
export const createRequestApplication = ({ magentoUrl, token }: DaffodilRequestOptions): Promise<ApplicationRef> =>
  createApplication({
    providers: [
      provideServerRendering(),
      provideHttpClient(withFetch()),
      provideMagentoDriver({ uri: magentoUrl }, withAuth()),
      provideDaffProductMagentoDriver(),
      // In a browser the token comes from storage. Here it comes from the request.
      { provide: DaffAuthStorageService, useValue: { getAuthToken: () => token ?? null }},
    ],
  }, { platformRef });
