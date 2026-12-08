import { TestBed } from '@angular/core/testing';

import {
  DaffPersonalizableProductFactory,
  DaffProductPersonalizationExtraFactory,
} from './personalizable-product.factory';
import { provideDaffProductPersonalizationTesting } from '../provider';

describe('@daffodil/product-personalization/testing | DaffPersonalizableProductFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideDaffProductPersonalizationTesting(),
      ],
    });
  });

  it('should create products with personalization options', () => {
    const product = TestBed.inject(DaffPersonalizableProductFactory).create();

    expect(product.id).toBeDefined();
    expect(product.personalization.length).toBeGreaterThan(0);
  });

  it('should number the options in order', () => {
    const product = TestBed.inject(DaffPersonalizableProductFactory).create();

    expect(product.personalization.map(({ sortOrder }) => sortOrder)).toEqual(product.personalization.map((_, i) => i));
  });

  describe('DaffProductPersonalizationExtraFactory', () => {
    it('should only create the personalization field', () => {
      const result = TestBed.inject(DaffProductPersonalizationExtraFactory).create();

      expect(Object.keys(result)).toEqual(['personalization']);
      expect(Array.isArray(result.personalization)).toBeTrue();
    });

    it('should use the personalization of the partial', () => {
      expect(TestBed.inject(DaffProductPersonalizationExtraFactory).create({ personalization: []}).personalization).toEqual([]);
    });
  });
});
