import { Observable } from 'rxjs';

import {
  DaffBaseDoc,
  DaffDoc,
} from '@daffodil/docs';

export interface DaffioDocsServiceInterface {
  get<T extends DaffBaseDoc = DaffDoc>(path: string): Observable<T>;
}
