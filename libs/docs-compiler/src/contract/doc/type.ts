import { DaffBaseDoc } from './base.type';
import { DaffDocsRenderedContent } from './rendered-content.type';
import { DaffDocTableOfContents } from '../toc/type';

/**
 * Represents some piece of documentation with content that can be rendered.
 */
export interface DaffDoc extends DaffBaseDoc {
  sourcePath: string;
  contents: DaffDocsRenderedContent;
  tableOfContents: DaffDocTableOfContents;
}
