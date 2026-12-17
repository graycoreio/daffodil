import {
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import {
  provideDaffProductDriver,
  provideDaffProductCustomAttributeDriver,
} from '@daffodil/product/driver';
import { provideDaffProductTesting } from '@daffodil/product/testing';

import { DaffTestingProductCustomAttributeService } from './custom-attribute.service';
import { DaffTestingProductService } from './product.service';

/**
 * Provides the {@link DaffTestingProductService} driver as the {@link DaffProductDriver}
 * and the {@link DaffTestingProductCustomAttributeService} as the {@link DaffProductCustomAttributeDriver}.
 * Includes {@link provideDaffProductTesting}.
 */
export const provideDaffProductTestingDriver = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffProductTesting(),
  provideDaffProductDriver(DaffTestingProductService),
  provideDaffProductCustomAttributeDriver(DaffTestingProductCustomAttributeService),
]);
