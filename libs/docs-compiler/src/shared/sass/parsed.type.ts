import { DaffDocsSassType } from './type.enum';

/**
 * The value of a Sass variable that is not a map, such as a color.
 */
export interface DaffDocsSassParsedValue {
  /**
   * The value as it is written in the Sass file.
   */
  raw: string;
  /**
   * The value without its quotes and the space around it.
   */
  parsed: string;
  type: DaffDocsSassType.VARIABLE | DaffDocsSassType.COLOR | DaffDocsSassType.STRING | DaffDocsSassType.UNKNOWN;
}

/**
 * The keys and values of a Sass map. A value that is a map is parsed too.
 */
export interface DaffDocsSassParsedMap {
  [key: string]: string | DaffDocsSassParsedMap;
}

/**
 * The value of a Sass variable that is a map.
 */
export interface DaffDocsSassParsedMapValue {
  /**
   * The value as it is written in the Sass file.
   */
  raw: string;
  parsed: DaffDocsSassParsedMap;
  type: DaffDocsSassType.MAP;
}

/**
 * The parsed value of a Sass variable.
 */
export type DaffDocsSassParsed = DaffDocsSassParsedValue | DaffDocsSassParsedMapValue;
