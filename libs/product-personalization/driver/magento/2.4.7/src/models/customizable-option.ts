import { MagentoProduct } from '@daffodil/product/driver/magento/2.4.7';

/**
 * The `__typename`s of Magento's built-in customizable options.
 */
export enum MagentoCustomizableOptionTypename {
  Field = 'CustomizableFieldOption',
  Area = 'CustomizableAreaOption',
  DropDown = 'CustomizableDropDownOption',
  Radio = 'CustomizableRadioOption',
  Checkbox = 'CustomizableCheckboxOption',
  Multiple = 'CustomizableMultipleOption',
  Date = 'CustomizableDateOption',
  File = 'CustomizableFileOption',
}

export enum MagentoCustomizableOptionPriceType {
  Fixed = 'FIXED',
  Percent = 'PERCENT',
  Dynamic = 'DYNAMIC',
}

export enum MagentoCustomizableDateType {
  Date = 'DATE',
  DateTime = 'DATE_TIME',
  Time = 'TIME',
}

/**
 * The fields shared by every Magento customizable option.
 */
export interface MagentoCustomizableOptionBase<T extends string = string> {
  __typename: T;
  uid: string;
  title: string;
  required: boolean;
  sort_order: number;
}

export interface MagentoCustomizableOptionPrice {
  price?: number;
  price_type?: MagentoCustomizableOptionPriceType;
}

/**
 * The value of an option that the shopper types in, such as a text field.
 */
export interface MagentoCustomizableEnteredValue extends MagentoCustomizableOptionPrice {
  uid: string;
}

export interface MagentoCustomizableTextValue extends MagentoCustomizableEnteredValue {
  max_characters?: number;
}

export interface MagentoCustomizableDateValue extends MagentoCustomizableEnteredValue {
  type?: MagentoCustomizableDateType;
}

/**
 * A choice of an option that the shopper picks from a list.
 */
export interface MagentoCustomizableSelectValue extends MagentoCustomizableOptionPrice {
  uid: string;
  title: string;
  sort_order: number;
}

/**
 * Magento's `value` field returns an object for some option types and a list for others,
 * so the fragment aliases it per type.
 */
export interface MagentoCustomizableFieldOption extends MagentoCustomizableOptionBase<MagentoCustomizableOptionTypename.Field> {
  field_value: MagentoCustomizableTextValue;
}

export interface MagentoCustomizableAreaOption extends MagentoCustomizableOptionBase<MagentoCustomizableOptionTypename.Area> {
  area_value: MagentoCustomizableTextValue;
}

export interface MagentoCustomizableDateOption extends MagentoCustomizableOptionBase<MagentoCustomizableOptionTypename.Date> {
  date_value: MagentoCustomizableDateValue;
}

export interface MagentoCustomizableDropDownOption extends MagentoCustomizableOptionBase<MagentoCustomizableOptionTypename.DropDown> {
  drop_down_value: Array<MagentoCustomizableSelectValue>;
}

export interface MagentoCustomizableRadioOption extends MagentoCustomizableOptionBase<MagentoCustomizableOptionTypename.Radio> {
  radio_value: Array<MagentoCustomizableSelectValue>;
}

export interface MagentoCustomizableCheckboxOption extends MagentoCustomizableOptionBase<MagentoCustomizableOptionTypename.Checkbox> {
  checkbox_value: Array<MagentoCustomizableSelectValue>;
}

export interface MagentoCustomizableMultipleOption extends MagentoCustomizableOptionBase<MagentoCustomizableOptionTypename.Multiple> {
  multiple_value: Array<MagentoCustomizableSelectValue>;
}

/**
 * The Magento customizable options that the driver supports out of the box.
 */
export type MagentoCustomizableOption =
  | MagentoCustomizableFieldOption
  | MagentoCustomizableAreaOption
  | MagentoCustomizableDateOption
  | MagentoCustomizableDropDownOption
  | MagentoCustomizableRadioOption
  | MagentoCustomizableCheckboxOption
  | MagentoCustomizableMultipleOption;

/**
 * A Magento product with its customizable options.
 */
export interface MagentoPersonalizableProduct extends MagentoProduct {
  options?: Array<MagentoCustomizableOptionBase>;
}
