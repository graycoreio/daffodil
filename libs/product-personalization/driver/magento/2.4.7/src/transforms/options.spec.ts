import { TestBed } from '@angular/core/testing';

import {
  DaffDatePersonalizationMode,
  DaffMultiselectPersonalizationDisplay,
  DaffPersonalizationOptionType,
  DaffPersonalizationPriceType,
  DaffSelectPersonalizationDisplay,
} from '@daffodil/product-personalization';
import {
  MagentoCustomizableAreaOption,
  MagentoCustomizableCheckboxOption,
  MagentoCustomizableDateOption,
  MagentoCustomizableDateType,
  MagentoCustomizableDropDownOption,
  MagentoCustomizableFieldOption,
  MagentoCustomizableMultipleOption,
  MagentoCustomizableOptionPriceType,
  MagentoCustomizableOptionTypename,
  MagentoCustomizableRadioOption,
  MagentoProductPersonalizationOptionTransform,
} from '@daffodil/product-personalization/driver/magento/2.4.7';
import {
  MagentoCustomizableAreaOptionFactory,
  MagentoCustomizableCheckboxOptionFactory,
  MagentoCustomizableDateOptionFactory,
  MagentoCustomizableDropDownOptionFactory,
  MagentoCustomizableFieldOptionFactory,
  MagentoCustomizableMultipleOptionFactory,
  MagentoCustomizableRadioOptionFactory,
} from '@daffodil/product-personalization/driver/magento/2.4.7/testing';

import { MAGENTO_PRODUCT_PERSONALIZATION_BUILT_IN_OPTION_TRANSFORMS } from './options';

describe('@daffodil/product-personalization/driver/magento | MAGENTO_PRODUCT_PERSONALIZATION_BUILT_IN_OPTION_TRANSFORMS', () => {
  const transform = (typename: string) => (option: any) =>
    MAGENTO_PRODUCT_PERSONALIZATION_BUILT_IN_OPTION_TRANSFORMS
      .find((t: MagentoProductPersonalizationOptionTransform) => t.typename === typename)
      .transform(option);

  it('should not include the file option', () => {
    expect(MAGENTO_PRODUCT_PERSONALIZATION_BUILT_IN_OPTION_TRANSFORMS.map(({ typename }) => typename)).not.toContain(MagentoCustomizableOptionTypename.File);
  });

  describe('field options', () => {
    let option: MagentoCustomizableFieldOption;

    beforeEach(() => {
      option = TestBed.inject(MagentoCustomizableFieldOptionFactory).create({
        required: true,
        sort_order: 3,
        field_value: { uid: 'uid', price: 5, price_type: MagentoCustomizableOptionPriceType.Percent, max_characters: 20 },
      });
    });

    it('should transform into a single line text option', () => {
      expect(transform(MagentoCustomizableOptionTypename.Field)(option)).toEqual({
        id: option.uid,
        type: DaffPersonalizationOptionType.Text,
        label: option.title,
        required: true,
        sortOrder: 3,
        multiline: false,
        maxLength: 20,
        price: { amount: 5, type: DaffPersonalizationPriceType.Percent },
      });
    });

    it('should leave out the max length and price when Magento reports zero', () => {
      option.field_value = { uid: 'uid', price: 0, price_type: MagentoCustomizableOptionPriceType.Fixed, max_characters: 0 };
      const result = transform(MagentoCustomizableOptionTypename.Field)(option);

      expect(result.maxLength).toBeUndefined();
      expect(result.price).toBeUndefined();
    });
  });

  it('should transform area options into multiline text options', () => {
    const option: MagentoCustomizableAreaOption = TestBed.inject(MagentoCustomizableAreaOptionFactory).create();
    const result = transform(MagentoCustomizableOptionTypename.Area)(option);

    expect(result.type).toEqual(DaffPersonalizationOptionType.Text);
    expect(result.multiline).toBeTrue();
  });

  it('should transform date options with the date mode', () => {
    const option: MagentoCustomizableDateOption = TestBed.inject(MagentoCustomizableDateOptionFactory).create();
    option.date_value = { ...option.date_value, type: MagentoCustomizableDateType.DateTime };
    const result = transform(MagentoCustomizableOptionTypename.Date)(option);

    expect(result.type).toEqual(DaffPersonalizationOptionType.Date);
    expect(result.mode).toEqual(DaffDatePersonalizationMode.DateTime);
  });

  it('should transform drop down options into dropdown select options with sorted values', () => {
    const option: MagentoCustomizableDropDownOption = TestBed.inject(MagentoCustomizableDropDownOptionFactory).create();
    option.drop_down_value = [
      { uid: 'b', title: 'B', sort_order: 2, price: 1, price_type: MagentoCustomizableOptionPriceType.Fixed },
      { uid: 'a', title: 'A', sort_order: 1, price: 0, price_type: MagentoCustomizableOptionPriceType.Fixed },
    ];
    const result = transform(MagentoCustomizableOptionTypename.DropDown)(option);

    expect(result.type).toEqual(DaffPersonalizationOptionType.Select);
    expect(result.display).toEqual(DaffSelectPersonalizationDisplay.Dropdown);
    expect(result.values).toEqual([
      { id: 'a', label: 'A', sortOrder: 1 },
      { id: 'b', label: 'B', sortOrder: 2, price: { amount: 1, type: DaffPersonalizationPriceType.Fixed }},
    ]);
  });

  it('should transform radio options into radio select options', () => {
    const option: MagentoCustomizableRadioOption = TestBed.inject(MagentoCustomizableRadioOptionFactory).create();
    const result = transform(MagentoCustomizableOptionTypename.Radio)(option);

    expect(result.display).toEqual(DaffSelectPersonalizationDisplay.Radio);
    expect(result.values.length).toEqual(option.radio_value.length);
  });

  it('should transform checkbox options into checkbox multiselect options', () => {
    const option: MagentoCustomizableCheckboxOption = TestBed.inject(MagentoCustomizableCheckboxOptionFactory).create();
    const result = transform(MagentoCustomizableOptionTypename.Checkbox)(option);

    expect(result.type).toEqual(DaffPersonalizationOptionType.Multiselect);
    expect(result.display).toEqual(DaffMultiselectPersonalizationDisplay.Checkbox);
  });

  it('should transform multiple options into list multiselect options', () => {
    const option: MagentoCustomizableMultipleOption = TestBed.inject(MagentoCustomizableMultipleOptionFactory).create();
    const result = transform(MagentoCustomizableOptionTypename.Multiple)(option);

    expect(result.type).toEqual(DaffPersonalizationOptionType.Multiselect);
    expect(result.display).toEqual(DaffMultiselectPersonalizationDisplay.List);
  });
});
