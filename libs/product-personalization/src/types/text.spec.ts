import { daffTextPersonalizationType } from './text';
import {
  DaffPersonalizationOptionType,
  DaffPersonalizationPriceType,
  DaffPersonalizationValidationErrorCode,
  DaffTextPersonalizationOption,
} from '../models/public_api';

describe('@daffodil/product-personalization | daffTextPersonalizationType', () => {
  let option: DaffTextPersonalizationOption;

  beforeEach(() => {
    option = {
      id: 'engraving',
      type: DaffPersonalizationOptionType.Text,
      label: 'Engraving',
      required: true,
      sortOrder: 1,
      multiline: false,
      maxLength: 5,
      price: { amount: 10, type: DaffPersonalizationPriceType.Percent },
    };
  });

  describe('isEmpty', () => {
    it('should treat whitespace as empty', () => {
      expect(daffTextPersonalizationType.isEmpty('  ')).toBeTrue();
    });

    it('should treat text as not empty', () => {
      expect(daffTextPersonalizationType.isEmpty('a')).toBeFalse();
    });
  });

  describe('validate', () => {
    it('should return no errors for text within the max length', () => {
      expect(daffTextPersonalizationType.validate(option, 'abcde')).toEqual([]);
    });

    it('should return a max length error for text over the max length', () => {
      expect(daffTextPersonalizationType.validate(option, 'abcdef')).toEqual([{ optionId: 'engraving', code: DaffPersonalizationValidationErrorCode.MaxLength }]);
    });

    it('should return an invalid value error for a non-string', () => {
      expect(daffTextPersonalizationType.validate(option, <any>5)).toEqual([{ optionId: 'engraving', code: DaffPersonalizationValidationErrorCode.InvalidValue }]);
    });
  });

  it('should compute a percentage surcharge from the base price', () => {
    expect(daffTextPersonalizationType.priceAdjustment(option, 'abc', 50)).toEqual(5);
  });

  it('should build the applied personalization', () => {
    expect(daffTextPersonalizationType.toApplied(option, 'abc', 50)).toEqual({
      optionId: 'engraving',
      label: 'Engraving',
      values: [{ id: null, label: 'abc', price: 5 }],
    });
  });
});
