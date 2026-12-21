import { DaffApiDoc } from './doc.type';

/**
 * The fields of an API doc that only a page has: its identity and place on the site.
 */
export type DaffApiDocPageField = 'id' | 'type' | 'path' | 'title' | 'breadcrumbs' | 'tableOfContents' | 'meta';

/**
 * An API doc that a component page shows in its API tab, such as the doc of `DaffButtonComponent`.
 * It has no page or route of its own, so it has none of the fields of a page.
 * `symbolId` identifies it, and its `slug` is the id of its heading on the component page.
 */
export type DaffEmbeddedApiDoc<T extends DaffApiDoc = DaffApiDoc> = T extends unknown ? Omit<T, DaffApiDocPageField> : never;
