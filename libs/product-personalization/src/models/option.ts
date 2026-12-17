import { DaffIdentifiable } from '@daffodil/core';

import { DaffPersonalizationOptionType } from './option-type.enum';
import { DaffPersonalizationPrice } from './price';

/**
 * The fields shared by every personalization option.
 *
 * `T` is an open string so that apps can declare their own types:
 *
 * ```ts
 * interface MyFileOption extends DaffPersonalizationOptionBase<'file'> {
 *   extensions: Array<string>;
 * }
 * ```
 */
export interface DaffPersonalizationOptionBase<T extends string = string> extends DaffIdentifiable {
  type: T;
  label: string;
  required: boolean;
  sortOrder: number;
  description?: string;
}

/**
 * A choice within a select-like personalization option.
 */
export interface DaffPersonalizationOptionValue extends DaffIdentifiable {
  label: string;
  sortOrder: number;
  price?: DaffPersonalizationPrice;
}

/**
 * Free text entered by the shopper, such as an engraving.
 */
export interface DaffTextPersonalizationOption extends DaffPersonalizationOptionBase<DaffPersonalizationOptionType.Text> {
  /**
   * Whether the text can span several lines.
   */
  multiline: boolean;
  maxLength?: number;
  price?: DaffPersonalizationPrice;
}

/**
 * How a select option should be rendered.
 */
export enum DaffSelectPersonalizationDisplay {
  Dropdown = 'dropdown',
  Radio = 'radio',
}

/**
 * A single choice from a list.
 */
export interface DaffSelectPersonalizationOption extends DaffPersonalizationOptionBase<DaffPersonalizationOptionType.Select> {
  display: DaffSelectPersonalizationDisplay;
  values: Array<DaffPersonalizationOptionValue>;
}

/**
 * The kind of a personalization swatch.
 */
export enum DaffPersonalizationSwatchType {
  Color = 'color',
  Image = 'image',
}

/**
 * A swatch rendered with a color.
 */
export interface DaffPersonalizationColorSwatch {
  type: DaffPersonalizationSwatchType.Color;
  /**
   * A CSS color.
   */
  color: string;
}

/**
 * A swatch rendered with an image.
 */
export interface DaffPersonalizationImageSwatch {
  type: DaffPersonalizationSwatchType.Image;
  url: string;
  alt?: string;
}

export type DaffPersonalizationSwatch = DaffPersonalizationColorSwatch | DaffPersonalizationImageSwatch;

/**
 * A choice within a swatch option.
 */
export interface DaffSwatchPersonalizationOptionValue extends DaffPersonalizationOptionValue {
  swatch: DaffPersonalizationSwatch;
}

/**
 * A single choice from a list of color or image swatches.
 */
export interface DaffSwatchPersonalizationOption extends DaffPersonalizationOptionBase<DaffPersonalizationOptionType.Swatch> {
  values: Array<DaffSwatchPersonalizationOptionValue>;
}

/**
 * How a multiselect option should be rendered.
 */
export enum DaffMultiselectPersonalizationDisplay {
  Checkbox = 'checkbox',
  List = 'list',
}

/**
 * Any number of choices from a list.
 * An option with a single value can be rendered as a toggle, such as "Add gift wrap".
 */
export interface DaffMultiselectPersonalizationOption extends DaffPersonalizationOptionBase<DaffPersonalizationOptionType.Multiselect> {
  display: DaffMultiselectPersonalizationDisplay;
  values: Array<DaffPersonalizationOptionValue>;
  minSelections?: number;
  maxSelections?: number;
}

/**
 * Which parts of a date a date option collects.
 */
export enum DaffDatePersonalizationMode {
  /**
   * The value is formatted as `YYYY-MM-DD`.
   */
  Date = 'date',
  /**
   * The value is formatted as `YYYY-MM-DDTHH:mm` with optional seconds.
   */
  DateTime = 'datetime',
  /**
   * The value is formatted as `HH:mm` with optional seconds.
   */
  Time = 'time',
}

/**
 * A date, a date and time, or a time.
 */
export interface DaffDatePersonalizationOption extends DaffPersonalizationOptionBase<DaffPersonalizationOptionType.Date> {
  mode: DaffDatePersonalizationMode;
  /**
   * The earliest allowed value, in the same format as the value.
   */
  min?: string;
  /**
   * The latest allowed value, in the same format as the value.
   */
  max?: string;
  price?: DaffPersonalizationPrice;
}

/**
 * The personalization options that Daffodil supports out of the box.
 */
export type DaffPersonalizationOption =
  | DaffTextPersonalizationOption
  | DaffSelectPersonalizationOption
  | DaffSwatchPersonalizationOption
  | DaffMultiselectPersonalizationOption
  | DaffDatePersonalizationOption;
