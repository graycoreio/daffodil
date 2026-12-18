import {
  inject,
  Injectable,
} from '@angular/core';
import { Observable } from 'rxjs';

import { DaffioDriverSupportMatrix } from '../../../../../../docs/driver-support/type';
import {
  DaffioAssetFetchService,
  DaffioAssetFetchServiceInterface,
} from '../../../../core/assets/fetch/service.interface';
import { DAFFIO_DOCS_PATH_TOKEN } from '../../../services/docs-path.token';

/**
 * The location of the driver support matrix that the docs build generates.
 */
export const DAFFIO_DRIVER_SUPPORT_LOCATION = 'docs/driver-support';

/**
 * Fetches the driver support matrix that the docs build generates from the packages' driver folders.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffioDriverSupportService {
  private fetchAsset: DaffioAssetFetchServiceInterface = inject(DaffioAssetFetchService);
  private docsPath = inject(DAFFIO_DOCS_PATH_TOKEN);

  get(): Observable<DaffioDriverSupportMatrix> {
    return this.fetchAsset.fetch<DaffioDriverSupportMatrix>(
      `${this.docsPath}/${DAFFIO_DRIVER_SUPPORT_LOCATION}.json`,
      DAFFIO_DRIVER_SUPPORT_LOCATION,
    );
  }
}
