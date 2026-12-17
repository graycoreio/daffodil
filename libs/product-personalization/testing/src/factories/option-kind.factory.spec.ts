import { TestBed } from '@angular/core/testing';

import { DaffPersonalizationOptionType } from '@daffodil/product-personalization';

import { DaffPersonalizationOptionKindFactory } from './option-kind.factory';
import { DaffTextPersonalizationOptionFactory } from './text-option.factory';
import { provideDaffPersonalizationOptionKindFactories } from '../injection-tokens/public_api';
import { provideDaffProductPersonalizationTesting } from '../provider';

describe('@daffodil/product-personalization/testing | DaffPersonalizationOptionKindFactory', () => {
  describe('when no factories are registered', () => {
    it('should throw when creating', () => {
      expect(() => TestBed.inject(DaffPersonalizationOptionKindFactory).create()).toThrowError();
    });
  });

  describe('when the built-in factories are registered', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideDaffProductPersonalizationTesting(),
        ],
      });
    });

    it('should create options of a built-in type', () => {
      const types: Array<string> = Object.values(DaffPersonalizationOptionType);

      TestBed.inject(DaffPersonalizationOptionKindFactory).createMany(10).forEach((option) => {
        expect(types).toContain(option.type);
      });
    });
  });

  describe('when only one factory is registered', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          ...provideDaffPersonalizationOptionKindFactories(DaffTextPersonalizationOptionFactory),
        ],
      });
    });

    it('should create options from that factory', () => {
      expect(TestBed.inject(DaffPersonalizationOptionKindFactory).create().type).toEqual(DaffPersonalizationOptionType.Text);
    });
  });
});
