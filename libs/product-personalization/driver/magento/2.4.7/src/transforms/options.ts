import {
  DaffDatePersonalizationMode,
  DaffDatePersonalizationOption,
  DaffMultiselectPersonalizationDisplay,
  DaffMultiselectPersonalizationOption,
  DaffPersonalizationOptionBase,
  DaffPersonalizationOptionType,
  DaffPersonalizationOptionValue,
  DaffSelectPersonalizationDisplay,
  DaffSelectPersonalizationOption,
  DaffTextPersonalizationOption,
} from '@daffodil/product-personalization';

import { magentoProductPersonalizationTransformPrice } from './price';
import { MagentoProductPersonalizationOptionTransform } from '../interfaces/public_api';
import {
  MagentoCustomizableAreaOption,
  MagentoCustomizableCheckboxOption,
  MagentoCustomizableDateOption,
  MagentoCustomizableDateType,
  MagentoCustomizableDropDownOption,
  MagentoCustomizableFieldOption,
  MagentoCustomizableMultipleOption,
  MagentoCustomizableOptionBase,
  MagentoCustomizableRadioOption,
  MagentoCustomizableOptionTypename,
  MagentoCustomizableSelectValue,
  MagentoCustomizableTextValue,
} from '../models/public_api';

const withPrice = <T>(base: T, price: ReturnType<typeof magentoProductPersonalizationTransformPrice>): T =>
  price ? { ...base, price } : base;

/**
 * Transforms the fields shared by every Magento customizable option.
 */
export const magentoProductPersonalizationTransformOptionBase = <T extends string>(option: MagentoCustomizableOptionBase, type: T): DaffPersonalizationOptionBase<T> => ({
  id: option.uid,
  type,
  label: option.title,
  required: !!option.required,
  sortOrder: option.sort_order ?? 0,
});

const transformText = (option: MagentoCustomizableOptionBase, value: MagentoCustomizableTextValue, multiline: boolean): DaffTextPersonalizationOption => withPrice(
  {
    ...magentoProductPersonalizationTransformOptionBase(option, DaffPersonalizationOptionType.Text),
    multiline,
    ...(value?.max_characters ? { maxLength: value.max_characters } : {}),
  },
  magentoProductPersonalizationTransformPrice(value),
);

/**
 * Transforms a Magento customizable option value that the shopper picks from a list.
 */
export const magentoProductPersonalizationTransformSelectValue = (value: MagentoCustomizableSelectValue): DaffPersonalizationOptionValue => withPrice(
  {
    id: value.uid,
    label: value.title,
    sortOrder: value.sort_order ?? 0,
  },
  magentoProductPersonalizationTransformPrice(value),
);

const transformValues = (values: Array<MagentoCustomizableSelectValue> = []): Array<DaffPersonalizationOptionValue> =>
  values
    .map(magentoProductPersonalizationTransformSelectValue)
    .sort((a, b) => a.sortOrder - b.sortOrder);

const transformSelect = (option: MagentoCustomizableOptionBase, values: Array<MagentoCustomizableSelectValue>, display: DaffSelectPersonalizationDisplay): DaffSelectPersonalizationOption => ({
  ...magentoProductPersonalizationTransformOptionBase(option, DaffPersonalizationOptionType.Select),
  display,
  values: transformValues(values),
});

const transformMultiselect = (option: MagentoCustomizableOptionBase, values: Array<MagentoCustomizableSelectValue>, display: DaffMultiselectPersonalizationDisplay): DaffMultiselectPersonalizationOption => ({
  ...magentoProductPersonalizationTransformOptionBase(option, DaffPersonalizationOptionType.Multiselect),
  display,
  values: transformValues(values),
});

const DATE_MODES: Record<MagentoCustomizableDateType, DaffDatePersonalizationMode> = {
  [MagentoCustomizableDateType.Date]: DaffDatePersonalizationMode.Date,
  [MagentoCustomizableDateType.DateTime]: DaffDatePersonalizationMode.DateTime,
  [MagentoCustomizableDateType.Time]: DaffDatePersonalizationMode.Time,
};

/**
 * The transforms for Magento's built-in customizable options.
 * Magento's file option is not included because uploading files is not supported by Magento's cart GraphQL.
 */
export const MAGENTO_PRODUCT_PERSONALIZATION_BUILT_IN_OPTION_TRANSFORMS: Array<MagentoProductPersonalizationOptionTransform<any, any>> = [
  <MagentoProductPersonalizationOptionTransform<MagentoCustomizableFieldOption, DaffTextPersonalizationOption>>{
    typename: MagentoCustomizableOptionTypename.Field,
    transform: (option) => transformText(option, option.field_value, false),
  },
  <MagentoProductPersonalizationOptionTransform<MagentoCustomizableAreaOption, DaffTextPersonalizationOption>>{
    typename: MagentoCustomizableOptionTypename.Area,
    transform: (option) => transformText(option, option.area_value, true),
  },
  <MagentoProductPersonalizationOptionTransform<MagentoCustomizableDateOption, DaffDatePersonalizationOption>>{
    typename: MagentoCustomizableOptionTypename.Date,
    transform: (option) => withPrice(
      {
        ...magentoProductPersonalizationTransformOptionBase(option, DaffPersonalizationOptionType.Date),
        mode: DATE_MODES[option.date_value?.type] ?? DaffDatePersonalizationMode.Date,
      },
      magentoProductPersonalizationTransformPrice(option.date_value),
    ),
  },
  <MagentoProductPersonalizationOptionTransform<MagentoCustomizableDropDownOption, DaffSelectPersonalizationOption>>{
    typename: MagentoCustomizableOptionTypename.DropDown,
    transform: (option) => transformSelect(option, option.drop_down_value, DaffSelectPersonalizationDisplay.Dropdown),
  },
  <MagentoProductPersonalizationOptionTransform<MagentoCustomizableRadioOption, DaffSelectPersonalizationOption>>{
    typename: MagentoCustomizableOptionTypename.Radio,
    transform: (option) => transformSelect(option, option.radio_value, DaffSelectPersonalizationDisplay.Radio),
  },
  <MagentoProductPersonalizationOptionTransform<MagentoCustomizableCheckboxOption, DaffMultiselectPersonalizationOption>>{
    typename: MagentoCustomizableOptionTypename.Checkbox,
    transform: (option) => transformMultiselect(option, option.checkbox_value, DaffMultiselectPersonalizationDisplay.Checkbox),
  },
  <MagentoProductPersonalizationOptionTransform<MagentoCustomizableMultipleOption, DaffMultiselectPersonalizationOption>>{
    typename: MagentoCustomizableOptionTypename.Multiple,
    transform: (option) => transformMultiselect(option, option.multiple_value, DaffMultiselectPersonalizationDisplay.List),
  },
];
