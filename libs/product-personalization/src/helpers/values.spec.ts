import {
  daffPersonalizationBuildInputs,
  daffPersonalizationInputsToApplied,
  daffPersonalizationPriceAdjustment,
  daffPersonalizationValidate,
} from './values';
import {
  DaffPersonalizationOption,
  DaffPersonalizationOptionType,
  DaffPersonalizationPriceType,
  DaffPersonalizationTypeMap,
  DaffPersonalizationValidationErrorCode,
  DaffSelectPersonalizationDisplay,
} from '../models/public_api';
import { DAFF_PERSONALIZATION_BUILT_IN_TYPES } from '../types/public_api';

describe('@daffodil/product-personalization | values helpers', () => {
  let typeMap: DaffPersonalizationTypeMap;
  let options: Array<DaffPersonalizationOption>;

  beforeEach(() => {
    typeMap = DAFF_PERSONALIZATION_BUILT_IN_TYPES.reduce((acc, def) => ({ ...acc, [def.type]: def }), {});
    options = [
      {
        id: 'engraving',
        type: DaffPersonalizationOptionType.Text,
        label: 'Engraving',
        required: true,
        sortOrder: 1,
        multiline: false,
        maxLength: 3,
        price: { amount: 2, type: DaffPersonalizationPriceType.Fixed },
      },
      {
        id: 'font',
        type: DaffPersonalizationOptionType.Select,
        label: 'Font',
        required: false,
        sortOrder: 2,
        display: DaffSelectPersonalizationDisplay.Radio,
        values: [{ id: 'serif', label: 'Serif', sortOrder: 1, price: { amount: 10, type: DaffPersonalizationPriceType.Percent }}],
      },
    ];
  });

  describe('daffPersonalizationValidate', () => {
    it('should return a required error for a missing required value', () => {
      expect(daffPersonalizationValidate(typeMap, options, {})).toEqual([{ optionId: 'engraving', code: DaffPersonalizationValidationErrorCode.Required }]);
    });

    it('should not return errors for a missing optional value', () => {
      expect(daffPersonalizationValidate(typeMap, options, { engraving: 'abc' })).toEqual([]);
    });

    it('should return the type validation errors for filled values', () => {
      expect(daffPersonalizationValidate(typeMap, options, { engraving: 'abcd', font: 'x' })).toEqual([
        { optionId: 'engraving', code: DaffPersonalizationValidationErrorCode.MaxLength },
        { optionId: 'font', code: DaffPersonalizationValidationErrorCode.InvalidValue },
      ]);
    });

    it('should only check required for options with an unregistered type', () => {
      const custom = { id: 'file', type: 'file', label: 'File', required: true, sortOrder: 3 };

      expect(daffPersonalizationValidate(typeMap, [custom], {})).toEqual([{ optionId: 'file', code: DaffPersonalizationValidationErrorCode.Required }]);
      expect(daffPersonalizationValidate(typeMap, [custom], { file: 'anything' })).toEqual([]);
    });
  });

  describe('daffPersonalizationPriceAdjustment', () => {
    it('should sum the surcharges of the filled values', () => {
      expect(daffPersonalizationPriceAdjustment(typeMap, options, { engraving: 'abc', font: 'serif' }, 50)).toEqual(7);
    });

    it('should skip empty values', () => {
      expect(daffPersonalizationPriceAdjustment(typeMap, options, { engraving: ' ' }, 50)).toEqual(0);
    });
  });

  describe('daffPersonalizationBuildInputs', () => {
    it('should build inputs for the filled values in option order', () => {
      expect(daffPersonalizationBuildInputs(typeMap, options, { font: 'serif', engraving: 'abc' })).toEqual([
        { optionId: 'engraving', type: DaffPersonalizationOptionType.Text, value: 'abc' },
        { optionId: 'font', type: DaffPersonalizationOptionType.Select, value: 'serif' },
      ]);
    });
  });

  describe('daffPersonalizationInputsToApplied', () => {
    it('should build the applied personalization for known inputs', () => {
      expect(daffPersonalizationInputsToApplied(typeMap, options, [
        { optionId: 'font', type: DaffPersonalizationOptionType.Select, value: 'serif' },
        { optionId: 'unknown', type: DaffPersonalizationOptionType.Text, value: 'x' },
      ], 50)).toEqual([
        { optionId: 'font', label: 'Font', values: [{ id: 'serif', label: 'Serif', price: 5 }]},
      ]);
    });
  });
});
