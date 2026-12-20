import {
  inject,
  Injectable,
  makeEnvironmentProviders,
} from '@angular/core';
import {
  Observable,
  of,
} from 'rxjs';

import { DaffDocFactory } from '@daffodil/docs/testing';
import {
  DaffBaseDoc,
  DaffDoc,
} from '@daffodil/docs-compiler/contract';

import { DaffioDocsServiceInterface } from './docs-service.interface';
import { DaffioDocsService } from './docs.service';

@Injectable({
  providedIn: 'root',
})
export class DaffioDocsTestingService implements DaffioDocsServiceInterface {
  private factory = inject(DaffDocFactory);

  get<T extends DaffBaseDoc = DaffDoc>(path: string): Observable<T> {
    return of(<T><DaffBaseDoc>this.factory.create({
      path,
    }));
  }
}

export const provideDaffioDocsTestingService = () => makeEnvironmentProviders([
  {
    provide: DaffioDocsService,
    useExisting: DaffioDocsTestingService,
  },
]);
