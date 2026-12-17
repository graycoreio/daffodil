import { DaffPersonalizationOptionType } from '@daffodil/product-personalization';

import { daffCartPersonalizationInputToPendingApplied } from './input-to-pending-applied';
import { daffCartPersonalizationInputsEqual } from './inputs-equal';

describe('@daffodil/cart-personalization | helpers', () => {
  describe('daffCartPersonalizationInputsEqual', () => {
    it('should ignore the order of inputs and multiselect values', () => {
      expect(daffCartPersonalizationInputsEqual(
        [
          { optionId: 'a', type: DaffPersonalizationOptionType.Text, value: 'x' },
          { optionId: 'b', type: DaffPersonalizationOptionType.Multiselect, value: ['1', '2']},
        ],
        [
          { optionId: 'b', type: DaffPersonalizationOptionType.Multiselect, value: ['2', '1']},
          { optionId: 'a', type: DaffPersonalizationOptionType.Text, value: 'x' },
        ],
      )).toBeTrue();
    });

    it('should detect different values', () => {
      expect(daffCartPersonalizationInputsEqual(
        [{ optionId: 'a', type: DaffPersonalizationOptionType.Text, value: 'x' }],
        [{ optionId: 'a', type: DaffPersonalizationOptionType.Text, value: 'y' }],
      )).toBeFalse();
    });

    it('should treat a missing list as empty', () => {
      expect(daffCartPersonalizationInputsEqual(undefined, [])).toBeTrue();
      expect(daffCartPersonalizationInputsEqual(undefined, [{ optionId: 'a', type: DaffPersonalizationOptionType.Text, value: 'x' }])).toBeFalse();
    });
  });

  describe('daffCartPersonalizationInputToPendingApplied', () => {
    it('should build one value per entry', () => {
      expect(daffCartPersonalizationInputToPendingApplied({ optionId: 'b', type: DaffPersonalizationOptionType.Multiselect, value: ['1', '2']})).toEqual({
        optionId: 'b',
        label: '',
        values: [{ id: null, label: '1' }, { id: null, label: '2' }],
      });
    });

    it('should leave out values that are not strings or numbers', () => {
      expect(daffCartPersonalizationInputToPendingApplied({ optionId: 'c', type: 'file', value: { url: 'https://example.com/a.png' }})).toEqual({
        optionId: 'c',
        label: '',
        values: [],
      });
    });
  });
});
