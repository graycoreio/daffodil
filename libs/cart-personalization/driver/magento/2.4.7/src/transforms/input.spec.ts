import {
  DaffCartItemInput,
  DaffCartItemInputType,
} from '@daffodil/cart';
import { DaffPersonalizedCartItemInput } from '@daffodil/cart-personalization';
import { DaffCartPersonalizationUnsupportedTypeError } from '@daffodil/cart-personalization/driver';
import { DaffPersonalizationOptionType } from '@daffodil/product-personalization';

import {
  MAGENTO_CART_PERSONALIZATION_BUILT_IN_INPUT_TRANSFORMS,
  magentoCartPersonalizationFormatDate,
  magentoCartPersonalizationInputTransform,
} from './input';

describe('@daffodil/cart-personalization/driver/magento | magentoCartPersonalizationInputTransform', () => {
  const transform = magentoCartPersonalizationInputTransform(MAGENTO_CART_PERSONALIZATION_BUILT_IN_INPUT_TRANSFORMS);
  let input: DaffPersonalizedCartItemInput;

  beforeEach(() => {
    input = {
      type: DaffCartItemInputType.Simple,
      productId: 'sku',
      qty: 1,
      personalization: [
        { optionId: 'engraving', type: DaffPersonalizationOptionType.Text, value: 'Ada' },
        { optionId: 'delivery', type: DaffPersonalizationOptionType.Date, value: '2026-12-24' },
        { optionId: 'font', type: DaffPersonalizationOptionType.Select, value: 'script' },
        { optionId: 'color', type: DaffPersonalizationOptionType.Swatch, value: 'red' },
        { optionId: 'extras', type: DaffPersonalizationOptionType.Multiselect, value: ['wrap', 'card']},
      ],
    };
  });

  it('should add entered and selected options, keeping the existing selected options', () => {
    expect(transform({ sku: 'sku', quantity: 1, selected_options: ['bundle']}, input)).toEqual({
      sku: 'sku',
      quantity: 1,
      selected_options: ['bundle', 'script', 'red', 'wrap', 'card'],
      entered_options: [
        { uid: 'engraving', value: 'Ada' },
        { uid: 'delivery', value: '2026-12-24 00:00:00' },
      ],
    });
  });

  it('should leave inputs without personalization unchanged', () => {
    const magentoInput = { sku: 'sku', quantity: 1 };
    const plain: DaffCartItemInput = { type: DaffCartItemInputType.Simple, productId: 'sku', qty: 1 };

    expect(transform(magentoInput, plain)).toEqual(magentoInput);
  });

  it('should throw for a type without a transform', () => {
    input.personalization = [<any>{ optionId: 'file', type: 'file', value: { url: 'x' }}];

    expect(() => transform({ sku: 'sku', quantity: 1 }, input)).toThrowError(DaffCartPersonalizationUnsupportedTypeError);
  });

  it('should use a custom transform for a custom type', () => {
    const custom = magentoCartPersonalizationInputTransform([
      ...MAGENTO_CART_PERSONALIZATION_BUILT_IN_INPUT_TRANSFORMS,
      { type: 'file', transform: (i) => ({ entered_options: [{ uid: i.optionId, value: i.value.url }]}) },
    ]);
    input.personalization = [<any>{ optionId: 'file', type: 'file', value: { url: 'https://example.com/a.png' }}];

    expect(custom({ sku: 'sku', quantity: 1 }, input).entered_options).toEqual([{ uid: 'file', value: 'https://example.com/a.png' }]);
  });

  describe('magentoCartPersonalizationFormatDate', () => {
    it('should format dates, date times, and times', () => {
      expect(magentoCartPersonalizationFormatDate('2026-12-24')).toEqual('2026-12-24 00:00:00');
      expect(magentoCartPersonalizationFormatDate('2026-12-24T10:30')).toEqual('2026-12-24 10:30:00');
      expect(magentoCartPersonalizationFormatDate('2026-12-24T10:30:15')).toEqual('2026-12-24 10:30:15');
      expect(magentoCartPersonalizationFormatDate('10:30')).toEqual('1970-01-01 10:30:00');
    });
  });
});
