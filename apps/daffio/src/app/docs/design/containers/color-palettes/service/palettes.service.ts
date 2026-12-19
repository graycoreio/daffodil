import {
  Inject,
  Injectable,
} from '@angular/core';
import { Observable } from 'rxjs';

import {
  crossOsFilename,
  DaffDocsColorPalette,
} from '@daffodil/docs';

import {
  DaffioAssetFetchService,
  DaffioAssetFetchServiceInterface,
} from '../../../../../core/assets/fetch/service.interface';
import { DAFFIO_DOCS_PATH_TOKEN } from '../../../../services/docs-path.token';

/**
 * The relative path to the file of the design system's color palettes, which the docs build writes.
 */
export const DOCS_LOCATION = 'sassdoc/color-palettes';

/**
 * A service that fetches the color palettes of the design system.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffioColorPaletteService {
  constructor(
    @Inject(DaffioAssetFetchService) private fetchAsset: DaffioAssetFetchServiceInterface,
    @Inject(DAFFIO_DOCS_PATH_TOKEN) private docsPath: string,
  ) {}

  /**
   * Fetches the color palettes.
   */
  get(): Observable<Array<DaffDocsColorPalette>> {
    return this.fetchAsset.fetch<Array<DaffDocsColorPalette>>(`${this.docsPath}/${crossOsFilename(DOCS_LOCATION)}.json`, DOCS_LOCATION);
  }
}
