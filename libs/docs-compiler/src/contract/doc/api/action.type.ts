import { DaffApiType } from './type.type';
import { DaffDocsApiRole } from '../../api/public_api';

export interface DaffApiActionDoc extends DaffApiType {
  role: DaffDocsApiRole.ACTION;
  /**
   * The action type. The API docs do not have it yet.
   */
  actionType?: string;
  /**
   * The API docs do not have the payload yet.
   */
  payload?: any;
}
