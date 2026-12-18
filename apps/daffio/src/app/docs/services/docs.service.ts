import {
  Inject,
  Injectable,
} from '@angular/core';
import { Observable } from 'rxjs';

import {
  crossOsFilename,
  DaffDoc,
} from '@daffodil/docs';

import { DAFFIO_DOCS_PATH_TOKEN } from './docs-path.token';
import { DaffioDocsServiceInterface } from './docs-service.interface';
import { getSafePath } from './safe-path';
import { DAFFIO_DOCS_PATH } from '../../../../docs/paths';
import {
  DaffioAssetFetchService,
  DaffioAssetFetchServiceInterface,
} from '../../core/assets/fetch/service.interface';

@Injectable({
  providedIn: 'root',
})
export class DaffioDocsService implements DaffioDocsServiceInterface {
  constructor(
    @Inject(DaffioAssetFetchService) private fetchAsset: DaffioAssetFetchServiceInterface,
    @Inject(DAFFIO_DOCS_PATH_TOKEN) private docsPath: string,
  ) {}

  get<T extends DaffDoc = DaffDoc>(path: string): Observable<T> {
    path = getSafePath(path);
    return this.fetchAsset.fetch<T>(`${this.docsPath}/${DAFFIO_DOCS_PATH}/${crossOsFilename(path)}.json`, path);
  }
}
