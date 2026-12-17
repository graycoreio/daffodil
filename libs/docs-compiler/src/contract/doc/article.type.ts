import { DaffDocType } from './doc-type';
import { DaffDoc } from './type';

/**
 * A markdown page, such as a guide, an explanation or a package guide.
 */
export interface DaffArticleDoc extends DaffDoc {
  type: DaffDocType.ARTICLE;
}
