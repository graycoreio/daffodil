import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RedirectCommand,
  ResolveFn,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import {
  catchError,
  of,
  take,
  tap,
} from 'rxjs';

import { daffUriTruncateQueryFragment } from '@daffodil/core/routing';
import { DaffPackageGuideDoc } from '@daffodil/docs-compiler/angular-components/contract';

import { environment } from '../../../../environments/environment';
import { daffioSetRouteBreadcrumbSchema } from '../../../seo/breadcrumb/route';
import { DaffioDocsService } from '../../services/docs.service';

/**
 * Resolves the page doc of a component, which embeds the API docs that its API tab shows.
 */
export const daffioDocsDesignComponentDocResolver: ResolveFn<DaffPackageGuideDoc> = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const docService = inject(DaffioDocsService);
  const router = inject(Router);

  return docService
    .get<DaffPackageGuideDoc>(daffUriTruncateQueryFragment(state.url))
    .pipe(
      take(1),
      tap((doc) => daffioSetRouteBreadcrumbSchema(environment.siteUrl, route, doc)),
      catchError(() => of(new RedirectCommand(router.parseUrl('/404'), { skipLocationChange: true }))),
    );
};
