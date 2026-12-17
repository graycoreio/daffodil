import { daffSelectPersonalizationType } from './select';
import {
  DaffPersonalizationOptionType,
  DaffPersonalizationPriceType,
  DaffPersonalizationValidationErrorCode,
  DaffSelectPersonalizationDisplay,
  DaffSelectPersonalizationOption,
} from '../models/public_api';

describe('@daffodil/product-personalization | daffSelectPersonalizationType', () => {
  let option: DaffSelectPersonalizationOption;

  beforeEach(() => {
    option = {
      id: 'font',
      type: DaffPersonalizationOptionType.Select,
      label: 'Font',
      required: false,
      sortOrder: 1,
      display: DaffSelectPersonalizationDisplay.Dropdown,
      values: [
        { id: 'serif', label: 'Serif', sortOrder: 1 },
        { id: 'script', label: 'Script', sortOrder: 2, price: { amount: 3, type: DaffPersonalizationPriceType.Fixed }},
      ],
    };
  });

  it('should have the select type', () => {
    expect(daffSelectPersonalizationType.type).toEqual(DaffPersonalizationOptionType.Select);
  });

  it('should treat an empty string as empty', () => {
    expect(daffSelectPersonalizationType.isEmpty('')).toBeTrue();
  });

  it('should return no errors for a known value', () => {
    expect(daffSelectPersonalizationType.validate(option, 'serif')).toEqual([]);
  });

  it('should return an invalid value error for an unknown value', () => {
    expect(daffSelectPersonalizationType.validate(option, 'comic')).toEqual([{ optionId: 'font', code: DaffPersonalizationValidationErrorCode.InvalidValue }]);
  });

  it('should return the chosen value surcharge', () => {
    expect(daffSelectPersonalizationType.priceAdjustment(option, 'script', 100)).toEqual(3);
    expect(daffSelectPersonalizationType.priceAdjustment(option, 'serif', 100)).toEqual(0);
  });

  it('should build the applied personalization from the chosen value', () => {
    expect(daffSelectPersonalizationType.toApplied(option, 'script', 100)).toEqual({
      optionId: 'font',
      label: 'Font',
      values: [{ id: 'script', label: 'Script', price: 3 }],
    });
  });
});
