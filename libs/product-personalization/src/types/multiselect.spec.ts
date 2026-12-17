import { daffMultiselectPersonalizationType } from './multiselect';
import {
  DaffMultiselectPersonalizationDisplay,
  DaffMultiselectPersonalizationOption,
  DaffPersonalizationOptionType,
  DaffPersonalizationPriceType,
  DaffPersonalizationValidationErrorCode,
} from '../models/public_api';

describe('@daffodil/product-personalization | daffMultiselectPersonalizationType', () => {
  let option: DaffMultiselectPersonalizationOption;

  beforeEach(() => {
    option = {
      id: 'extras',
      type: DaffPersonalizationOptionType.Multiselect,
      label: 'Extras',
      required: false,
      sortOrder: 1,
      display: DaffMultiselectPersonalizationDisplay.Checkbox,
      minSelections: 1,
      maxSelections: 2,
      values: [
        { id: 'wrap', label: 'Gift wrap', sortOrder: 1, price: { amount: 5, type: DaffPersonalizationPriceType.Fixed }},
        { id: 'card', label: 'Card', sortOrder: 2, price: { amount: 10, type: DaffPersonalizationPriceType.Percent }},
        { id: 'box', label: 'Box', sortOrder: 3 },
      ],
    };
  });

  it('should treat an empty list as empty', () => {
    expect(daffMultiselectPersonalizationType.isEmpty([])).toBeTrue();
    expect(daffMultiselectPersonalizationType.isEmpty(['wrap'])).toBeFalse();
  });

  it('should return no errors for known values within the limits', () => {
    expect(daffMultiselectPersonalizationType.validate(option, ['wrap', 'card'])).toEqual([]);
  });

  it('should return an invalid value error when a value is unknown', () => {
    expect(daffMultiselectPersonalizationType.validate(option, ['wrap', 'bow'])).toEqual([{ optionId: 'extras', code: DaffPersonalizationValidationErrorCode.InvalidValue }]);
  });

  it('should return a max selections error when too many values are chosen', () => {
    expect(daffMultiselectPersonalizationType.validate(option, ['wrap', 'card', 'box'])).toEqual([{ optionId: 'extras', code: DaffPersonalizationValidationErrorCode.MaxSelections }]);
  });

  it('should return a min selections error when too few values are chosen', () => {
    option.minSelections = 2;
    expect(daffMultiselectPersonalizationType.validate(option, ['wrap'])).toEqual([{ optionId: 'extras', code: DaffPersonalizationValidationErrorCode.MinSelections }]);
  });

  it('should sum the surcharges of the chosen values', () => {
    expect(daffMultiselectPersonalizationType.priceAdjustment(option, ['wrap', 'card'], 20)).toEqual(7);
  });

  it('should build the applied personalization from the chosen values', () => {
    expect(daffMultiselectPersonalizationType.toApplied(option, ['wrap', 'box'], 20)).toEqual({
      optionId: 'extras',
      label: 'Extras',
      values: [
        { id: 'wrap', label: 'Gift wrap', price: 5 },
        { id: 'box', label: 'Box' },
      ],
    });
  });
});
