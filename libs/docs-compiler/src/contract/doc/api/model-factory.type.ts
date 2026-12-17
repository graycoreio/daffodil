import { DaffApiService } from './service.type';
import {
  DaffDocsApiRef,
  DaffDocsApiRole,
} from '../../api/public_api';

export interface DaffApiModelFactoryDoc extends DaffApiService {
  role: DaffDocsApiRole.MODEL_FACTORY;
  /**
   * The model that the factory builds. The API docs do not have it yet.
   */
  model?: DaffDocsApiRef;
}
