import { InjectionToken } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { makeMagentoProductDriverFeature } from './feature';
import { MAGENTO_PRODUCT_CONFIG_TOKEN } from './interfaces/public_api';
import { provideDaffProductMagentoDriver } from './provider';

describe('@daffodil/product/driver/magento | provideDaffProductMagentoDriver', () => {
  const TEST_TOKEN = new InjectionToken<Array<string>>('TEST_TOKEN');
  const first = makeMagentoProductDriverFeature([{ provide: TEST_TOKEN, useValue: 'first', multi: true }]);
  const second = makeMagentoProductDriverFeature([{ provide: TEST_TOKEN, useValue: 'second', multi: true }]);

  it('should return plain providers when called without features', () => {
    expect(Array.isArray(provideDaffProductMagentoDriver())).toBeTrue();
  });

  it('should include the providers of every feature, in order, when only features are passed', () => {
    TestBed.configureTestingModule({
      providers: [provideDaffProductMagentoDriver(first, second)],
    });

    expect(TestBed.inject(TEST_TOKEN)).toEqual(['first', 'second']);
  });

  it('should apply the config and include the features when both are passed', () => {
    TestBed.configureTestingModule({
      providers: [provideDaffProductMagentoDriver({ baseMediaUrl: 'https://my-store.com/media/' }, first, second)],
    });

    expect(TestBed.inject(TEST_TOKEN)).toEqual(['first', 'second']);
    expect(TestBed.inject(MAGENTO_PRODUCT_CONFIG_TOKEN).baseMediaUrl).toEqual('https://my-store.com/media/');
  });
});
