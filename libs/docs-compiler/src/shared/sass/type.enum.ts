/**
 * The kind of value that a Sass variable has, as {@link daffDocsReadSass} reads it.
 */
export enum DaffDocsSassType {
  MAP = 'sass-map',
  VARIABLE = 'sass-variable',
  COLOR = 'color',
  STRING = 'string',
  UNKNOWN = 'unknown',
};
