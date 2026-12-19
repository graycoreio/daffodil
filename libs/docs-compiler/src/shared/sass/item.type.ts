import { DaffDocsSassParsed } from './parsed.type';

/**
 * A documented item of a Sass file, such as a variable, as SassDoc parses it from its `///` comment.
 * {@link daffDocsReadSass} adds the parsed value of a variable to its `context`.
 *
 * @see http://sassdoc.com/data-interface/
 */
export interface DaffDocsSassItem {
  context: {
    /**
     * The kind of item, such as `variable` or `mixin`.
     */
    type: string;
    name: string;
    /**
     * The value of a variable, as it is written in the Sass file.
     */
    value: string;
    /**
     * The value of a variable, parsed.
     */
    parsedValue: DaffDocsSassParsed;
    [key: string]: any;
  };
  /**
   * The groups of its `@group` annotations.
   */
  group: Array<string>;
  description: string;
  access: 'public' | 'private';
  /**
   * The file of the item, relative to the source.
   */
  file: {
    path: string;
    name: string;
  };
  [key: string]: any;
}
