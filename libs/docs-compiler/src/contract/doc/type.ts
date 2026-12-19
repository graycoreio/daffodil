import { DaffBaseDoc } from './base.type';
import { DaffDocsRenderedContent } from './rendered-content.type';
import type { DaffDocExampleSources } from '../example/type';
import { DaffDocTableOfContents } from '../toc/type';

/**
 * Represents some piece of documentation with content that can be rendered.
 */
export interface DaffDoc extends DaffBaseDoc {
  contents: DaffDocsRenderedContent;
  tableOfContents: DaffDocTableOfContents;
  /**
   * The sources of the examples that the `example` elements in `contents` show, by id.
   * Only a page that shows the source of an example has them.
   */
  exampleSources?: DaffDocExampleSources;
}
