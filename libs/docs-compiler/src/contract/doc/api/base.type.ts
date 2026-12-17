import { DaffDocsApiType } from '../../api/public_api';
import { DaffDocExample } from '../../example/public_api';
import { DaffDocKind } from '../../kind/enum';
import { DaffDocTableOfContents } from '../../toc/type';
import { DaffBaseDoc } from '../base.type';
import { DaffDocType } from '../doc-type';
import { DaffDocsRenderedContent } from '../rendered-content.type';

/**
 * An API doc that includes the type of the symbol.
 * It has no `contents`. Its page is drawn from its fields, and its text is in `description`.
 */
export interface DaffApiDocBase extends DaffBaseDoc {
  type: DaffDocType.API;
  /**
   * API docs always have the kind `API`.
   */
  kind: DaffDocKind;
  sourcePath: string;
  tableOfContents: DaffDocTableOfContents;
  /**
   * The id of the documented symbol, the path of its source folder and its name, such as `cart/src/DaffCart`.
   * The doc's `id` is the path of its page, like that of every other page.
   */
  symbolId: string;
  docType: DaffDocsApiType;
  /**
   * What the symbol is for. One of `DaffDocsApiRole`, or a role that the site added.
   */
  role: string;
  examples: Array<DaffDocExample>;
  description: DaffDocsRenderedContent;
  importExample: DaffDocsRenderedContent;
  sourceApiBlock: DaffDocsRenderedContent;
  slug: string;
  name: string;
  /**
   * The deprecation message. Only deprecated symbols have one.
   */
  deprecated?: string;
  package: string;
}
