import {
  Inject,
  Injectable,
} from '@angular/core';
import { Observable } from 'rxjs';

import {
  DaffBaseDoc,
  DaffDoc,
  daffDocsGetAssetPath,
} from '@daffodil/docs-compiler/contract';

import { DAFFIO_DOCS_PATH_TOKEN } from './docs-path.token';
import { DaffioDocsServiceInterface } from './docs-service.interface';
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

  /**
   * Gets the doc of a page.
   *
   * @param path the URL path of the page, with a leading slash, such as `/docs/guides/getting-started`.
   */
  get<T extends DaffBaseDoc = DaffDoc>(path: string): Observable<T> {
    return this.fetchAsset.fetch<T>(`${this.docsPath}/${daffDocsGetAssetPath(path)}`, path);
  }
}
