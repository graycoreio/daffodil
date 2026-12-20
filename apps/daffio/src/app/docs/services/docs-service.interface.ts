import { Observable } from 'rxjs';

import {
  DaffBaseDoc,
  DaffDoc,
} from '@daffodil/docs-compiler/contract';

export interface DaffioDocsServiceInterface {
  get<T extends DaffBaseDoc = DaffDoc>(path: string): Observable<T>;
}
