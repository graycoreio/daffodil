import { DaffBaseDoc } from './base.type';
import { DaffDocsRenderedContent } from './rendered-content.type';
import type { DaffDocExampleSources } from '../example/type';
import type { DaffDocInstalls } from '../install/type';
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
  /**
   * The install data of the packages that the `install` elements in `contents` show, by package name.
   * Only a page with an `install` element has them.
   */
  installs?: DaffDocInstalls;
}
