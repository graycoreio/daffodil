import { DaffDocType } from './doc-type';
import { DaffBreadcrumb } from '../breadcrumb/type';
import { DaffDocOpenGraph } from '../og/type';

/**
 * A basic generated document that represents some piece of documentation.
 */
export interface DaffBaseDoc {
  /**
   * The id of the doc. It is the same as `path`.
   */
  id: string;
  /**
   * What shape the doc has, and so which component renders it.
   */
  type: DaffDocType;
  title: string;
  breadcrumbs: Array<DaffBreadcrumb>;
  /**
   * The URL path of the page, with a leading slash, such as `/docs/guides/getting-started`.
   */
  path: string;
  /**
   * The path to the source file for this doc, relative to the repo root.
   * The path will start with a leading slash.
   * The source of an API package doc is its entry point, such as `/libs/cart/src/index.ts`.
   */
  sourcePath: string;
  /**
   * The Open Graph values of the page. Only a page with an image of its own has them.
   * For any other page, use {@link DAFF_DOCS_OG_IMAGE_DEFAULT_PATH}.
   */
  og?: DaffDocOpenGraph;
}
