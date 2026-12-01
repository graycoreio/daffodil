import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import {
  DaffInMemoryBackendInterface,
  provideDaffInMemoryBackends,
  provideDaffInMemoryRoutableObjects,
} from '@daffodil/driver/in-memory';
import {
  provideDaffProductDriver,
  provideDaffProductCustomAttributeDriver,
} from '@daffodil/product/driver';
import { provideDaffProductTesting } from '@daffodil/product/testing';

import { DaffInMemoryProductCustomAttributeService } from './custom-attribute.service';
import { DaffInMemoryProductService } from './product.service';
import { daffProductInMemoryRoutableObjects } from './routable-objects.token';
import { DaffInMemoryBackendProductCustomAttributeService } from '../backend/custom-attribute.service';
import { DaffInMemoryBackendProductService } from '../backend/product.service';

/**
 * Provides the Daffodil product in-memory driver and its dependencies.
 * Includes {@link provideDaffProductTesting}.
 */
export const provideDaffProductInMemoryDriver = (): Array<Provider | EnvironmentProviders> => [
  provideDaffProductTesting(),
  DaffInMemoryProductService,
  provideDaffProductDriver(DaffInMemoryProductService),
  provideDaffInMemoryBackends<DaffInMemoryBackendInterface>(
    DaffInMemoryBackendProductService,
    DaffInMemoryBackendProductCustomAttributeService,
  ),
  provideDaffInMemoryRoutableObjects('PRODUCT', daffProductInMemoryRoutableObjects),
  DaffInMemoryProductCustomAttributeService,
  provideDaffProductCustomAttributeDriver(DaffInMemoryProductCustomAttributeService),
];
