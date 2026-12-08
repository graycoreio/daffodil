import { TestBed } from '@angular/core/testing';

import {
  DAFF_PERSONALIZATION_TYPES,
  provideDaffPersonalizationTypes,
} from './types.token';
import { DaffPersonalizationTypeDefinition } from '../models/public_api';

describe('@daffodil/product-personalization | DAFF_PERSONALIZATION_TYPES', () => {
  let first: DaffPersonalizationTypeDefinition;
  let second: DaffPersonalizationTypeDefinition;
  let other: DaffPersonalizationTypeDefinition;

  beforeEach(() => {
    const def = (type: string): DaffPersonalizationTypeDefinition => ({
      type,
      isEmpty: () => false,
      validate: () => [],
      priceAdjustment: () => 0,
      toApplied: () => null,
    });
    first = def('file');
    second = def('file');
    other = def('number');
  });

  it('should default to an empty array', () => {
    expect(TestBed.inject(DAFF_PERSONALIZATION_TYPES)).toEqual([]);
  });

  describe('when types are provided', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          ...provideDaffPersonalizationTypes(first, other),
          ...provideDaffPersonalizationTypes(second),
        ],
      });
    });

    it('should provide the types', () => {
      expect(TestBed.inject(DAFF_PERSONALIZATION_TYPES)).toEqual([first, other, second]);
    });
  });
});
