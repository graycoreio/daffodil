import { TestBed } from '@angular/core/testing';

import { DaffCartItemFactory } from '@daffodil/cart/testing';
import {
  MagentoCartItemSelectedOptionPriceType,
  MagentoPersonalizedCartItem,
} from '@daffodil/cart-personalization/driver/magento/2.4.7';
import { MagentoPersonalizedCartItemFactory } from '@daffodil/cart-personalization/driver/magento/2.4.7/testing';

import { magentoCartPersonalizationCartItemTransform } from './cart-item';

describe('@daffodil/cart-personalization/driver/magento | magentoCartPersonalizationCartItemTransform', () => {
  let magentoItem: MagentoPersonalizedCartItem;

  beforeEach(() => {
    magentoItem = TestBed.inject(MagentoPersonalizedCartItemFactory).create();
    magentoItem.customizable_options = [
      {
        customizable_option_uid: 'font',
        label: 'Font',
        type: 'drop_down',
        is_required: false,
        sort_order: 2,
        values: [{
          customizable_option_value_uid: 'script',
          label: 'Script',
          value: '7',
          price: { type: MagentoCartItemSelectedOptionPriceType.Fixed, units: '$', value: 3 },
        }],
      },
      {
        customizable_option_uid: 'engraving',
        label: 'Engraving',
        type: 'field',
        is_required: true,
        sort_order: 1,
        values: [{
          customizable_option_value_uid: 'engraving-value',
          label: '',
          value: 'Ada',
          price: { type: MagentoCartItemSelectedOptionPriceType.Percent, units: '%', value: 10 },
        }],
      },
    ];
  });

  it('should add the sorted applied personalization to the cart item', () => {
    const daffItem = TestBed.inject(DaffCartItemFactory).create();
    const result = magentoCartPersonalizationCartItemTransform(daffItem, magentoItem);

    expect(result.id).toEqual(daffItem.id);
    expect(result.personalization).toEqual([
      {
        optionId: 'engraving',
        label: 'Engraving',
        values: [{ id: null, label: 'Ada' }],
      },
      {
        optionId: 'font',
        label: 'Font',
        values: [{ id: 'script', label: 'Script', price: 3 }],
      },
    ]);
  });

  it('should set an empty list when the item has no customizable options', () => {
    delete magentoItem.customizable_options;

    expect(magentoCartPersonalizationCartItemTransform(TestBed.inject(DaffCartItemFactory).create(), magentoItem).personalization).toEqual([]);
  });
});
