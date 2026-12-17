import { DaffDocsApiClass } from './class.type';
import { DaffDocsApiRole } from '../../api/public_api';

export interface DaffApiErrorDoc extends DaffDocsApiClass {
  role: DaffDocsApiRole.ERROR;
  /**
   * The error code. The API docs do not have it yet.
   */
  code?: string;
}
