/**
 * What shape a page doc has, and so which component renders it.
 * The docs compiler sets it, and its values are the same in every project.
 * `kind` says which section of a site a page is in, and the site decides it.
 */
export enum DaffDocType {
  /**
   * A markdown page, such as a guide.
   */
  ARTICLE = 'article',
  /**
   * The page of a component, from its README.
   */
  COMPONENT = 'component',
  /**
   * The page of an exported symbol.
   */
  API = 'api',
  /**
   * The page of a package entry point, which lists its symbols.
   */
  API_PACKAGE = 'api-package',
}
