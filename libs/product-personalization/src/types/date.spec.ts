import { daffDatePersonalizationType } from './date';
import {
  DaffDatePersonalizationMode,
  DaffDatePersonalizationOption,
  DaffPersonalizationOptionType,
  DaffPersonalizationValidationErrorCode,
} from '../models/public_api';

describe('@daffodil/product-personalization | daffDatePersonalizationType', () => {
  let option: DaffDatePersonalizationOption;

  beforeEach(() => {
    option = {
      id: 'delivery',
      type: DaffPersonalizationOptionType.Date,
      label: 'Delivery date',
      required: true,
      sortOrder: 1,
      mode: DaffDatePersonalizationMode.Date,
      min: '2026-01-01',
      max: '2026-12-31',
    };
  });

  it('should return no errors for a date in range', () => {
    expect(daffDatePersonalizationType.validate(option, '2026-06-01')).toEqual([]);
  });

  it('should return an out of range error for a date outside the range', () => {
    expect(daffDatePersonalizationType.validate(option, '2027-01-01')).toEqual([{ optionId: 'delivery', code: DaffPersonalizationValidationErrorCode.OutOfRange }]);
  });

  it('should return an invalid value error for a value in the wrong format', () => {
    expect(daffDatePersonalizationType.validate(option, '2026-06-01T10:00')).toEqual([{ optionId: 'delivery', code: DaffPersonalizationValidationErrorCode.InvalidValue }]);
  });

  it('should accept a date and time in datetime mode', () => {
    option = { ...option, mode: DaffDatePersonalizationMode.DateTime, min: undefined, max: undefined };
    expect(daffDatePersonalizationType.validate(option, '2026-06-01T10:00')).toEqual([]);
  });

  it('should accept a time in time mode', () => {
    option = { ...option, mode: DaffDatePersonalizationMode.Time, min: undefined, max: undefined };
    expect(daffDatePersonalizationType.validate(option, '10:00:30')).toEqual([]);
  });

  it('should have no surcharge when the option has no price', () => {
    expect(daffDatePersonalizationType.priceAdjustment(option, '2026-06-01', 10)).toEqual(0);
  });
});
