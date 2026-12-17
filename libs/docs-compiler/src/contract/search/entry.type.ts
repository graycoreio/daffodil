import type { DaffDocsApiType } from '../api/public_api';
import type { DaffDocsApiHostDirective } from '../doc/api/directive.type';
import type { DaffDocKind } from '../kind/public_api';

/**
 * The search index entry of a page.
 * The docs build writes one file for each page, and a search service such as Algolia indexes it.
 *
 * Markdown pages have `contents`. API pages have `description` and the fields of their symbol.
 * Component pages also have the names of the symbols in their API tab.
 */
export interface DaffDocsSearchEntry {
  /**
   * The URL path of the page, such as `/docs/api/cart/DaffCart`.
   * It is unique, so Algolia uses it as the `objectID` of the record.
   */
  id: string;
  /**
   * The section of the site that the page is in. The entry of a page without one has none.
   */
  kind?: DaffDocKind;
  title: string;
  /**
   * The rendered contents of a markdown page.
   */
  contents?: string;
  /**
   * The name of the package that the page documents, such as `@daffodil/cart`.
   * Package docs and API docs have one.
   */
  package?: string;
  /**
   * The name of the symbol of an API page.
   */
  name?: string;
  /**
   * The doc type of the symbol of an API page.
   */
  docType?: DaffDocsApiType;
  /**
   * The role of the symbol of an API page.
   */
  role?: string;
  /**
   * The slug of the symbol of an API page.
   */
  slug?: string;
  /**
   * The rendered description of the symbol of an API page.
   */
  description?: string;
  /**
   * The selector of a component or directive.
   */
  selector?: string;
  /**
   * The host directives of a component or directive.
   */
  hostDirectives?: Array<DaffDocsApiHostDirective>;
  /**
   * The names of the API symbols that a component page shows, so that a search for a symbol finds the page.
   */
  symbols?: Array<string>;
}
