import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import {
  catchError,
  of,
  take,
} from 'rxjs';

import {
  daffDocsGetAssetPath,
  DaffDocsNavList,
} from '@daffodil/docs-compiler/contract';

import {
  DAFFIO_DOCS_PATH,
  DAFFIO_DOC_KIND_PATH_SEGMENT_MAP,
} from '../../../../../docs/paths';
import { DaffioAssetFetchService } from '../../../core/assets/fetch/service.interface';
import { DAFFIO_DOCS_PATH_TOKEN } from '../../services/docs-path.token';

const PACKAGES_URL = `/${DAFFIO_DOCS_PATH}/${DAFFIO_DOC_KIND_PATH_SEGMENT_MAP.PACKAGE}`;

/**
 * Resolves the nav index of the package of a package page, which lists the pages of that package.
 * The package is the first segment of the route.
 * It resolves `null` for a package that has no index, so that the page still loads.
 */
export const daffioDocsPackageIndexResolver: ResolveFn<DaffDocsNavList | null> = (route) => {
  const fetchAsset = inject(DaffioAssetFetchService);
  const docsPath = inject(DAFFIO_DOCS_PATH_TOKEN);
  const path = `${PACKAGES_URL}/${route.url[0]?.path}/index`;

  try {
    return fetchAsset.fetch<DaffDocsNavList>(`${docsPath}/${daffDocsGetAssetPath(path)}`, path).pipe(
      take(1),
      catchError(() => of(null)),
    );
  } catch {
    return of(null);
  }
};
