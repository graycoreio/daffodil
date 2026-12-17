import { TestBed } from '@angular/core/testing';

import { DaffInMemoryBackendProductService } from '@daffodil/product/driver/in-memory';
import { DaffProductTestingModule } from '@daffodil/product/testing';
import {
  DAFF_PERSONALIZATION_BUILT_IN_TYPES,
  DAFF_PERSONALIZATION_TYPES,
  DaffPersonalizableProduct,
} from '@daffodil/product-personalization';

import { provideDaffProductPersonalizationInMemoryDriver } from './provider';

describe('@daffodil/product-personalization/driver/in-memory | provideDaffProductPersonalizationInMemoryDriver', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        DaffProductTestingModule,
      ],
      providers: [
        provideDaffProductPersonalizationInMemoryDriver(),
      ],
    });
  });

  it('should give every in-memory product a personalization list', () => {
    const products = <Array<DaffPersonalizableProduct>>TestBed.inject(DaffInMemoryBackendProductService).products;

    products.forEach((product) => {
      expect(Array.isArray(product.personalization)).toBeTrue();
    });
    expect(products.some((product) => product.personalization.length > 0)).toBeTrue();
  });

  it('should register the built-in types', () => {
    expect(TestBed.inject(DAFF_PERSONALIZATION_TYPES).map(({ type }) => type)).toEqual(DAFF_PERSONALIZATION_BUILT_IN_TYPES.map(({ type }) => type));
  });
});
