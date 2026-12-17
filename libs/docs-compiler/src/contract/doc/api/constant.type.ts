import { DaffApiDocBase } from './base.type';
import { DaffDocsApiRole } from '../../api/public_api';
import { DaffDocsRenderedContent } from '../rendered-content.type';

/**
 * An API doc base for doc roles that are types.
 */
export interface DaffApiConstant extends DaffApiDocBase {
  /**
   * The type of the constant, with links to the API pages of the symbols in it.
   * It is not called `type`, since `type` says what shape a page doc has.
   */
  valueType: DaffDocsRenderedContent;
}

export interface DaffApiConstantDoc extends DaffApiConstant {
  role: DaffDocsApiRole.CONSTANT;
}
