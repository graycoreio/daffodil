import {
  importProvidersFrom,
  makeEnvironmentProviders,
} from '@angular/core';

import { DaffAuthMagentoDriverModule } from '@daffodil/auth/driver/magento/2.4.7';
import { DaffMagentoAuthorizeNetDriverModule } from '@daffodil/authorizenet/driver/magento/2.4.7';
import { DaffCartMagentoDriverModule } from '@daffodil/cart/driver/magento/2.4.7';
import { DaffCategoryMagentoDriverModule } from '@daffodil/category/driver/magento/2.4.7';
import { withOperationCache } from '@daffodil/driver/magento';
import { provideMagentoDriver } from '@daffodil/driver/magento/2.4.8';
import { provideDaffExternalRouterMagentoDriver } from '@daffodil/external-router/driver/magento/2.4.3';
import { DaffGeographyMagentoDriverModule } from '@daffodil/geography/driver/magento/2.4.7';
import { provideDaffNavigationMagentoDriver } from '@daffodil/navigation/driver/magento/2.4.7';
import { DaffNewsletterTestingDriverModule } from '@daffodil/newsletter/driver/testing';
import { DaffProductMagentoDriverModule } from '@daffodil/product/driver/magento/2.4.7';

import { possibleTypes } from './magento/fragmentTypes.json';
import { environment } from '../../environments/environment';
import { MagentoEnvironmentDriverConfiguration } from '../../environments/environment.interface';

export const provideDemoDrivers = () => [
  makeEnvironmentProviders([
    importProvidersFrom(
      DaffAuthMagentoDriverModule.forRoot(),
      DaffProductMagentoDriverModule.forRoot({
        baseMediaUrl: 'https://magento2.test/media/',
      }),
      DaffCartMagentoDriverModule.forRoot(),
      DaffNewsletterTestingDriverModule.forRoot(),
      DaffGeographyMagentoDriverModule.forRoot(),
      DaffCategoryMagentoDriverModule.forRoot(),
      DaffMagentoAuthorizeNetDriverModule.forRoot((<MagentoEnvironmentDriverConfiguration>environment.driver).anetConfig),
    ),
    provideDaffNavigationMagentoDriver(),
    provideMagentoDriver(
      {
        uri: (<MagentoEnvironmentDriverConfiguration>environment.driver).domain + '/graphql',
        withCredentials: false,
        possibleTypes,
        typePolicies: {},
      },
      withOperationCache(),
    ),
    provideDaffExternalRouterMagentoDriver(),
  ]),
];
