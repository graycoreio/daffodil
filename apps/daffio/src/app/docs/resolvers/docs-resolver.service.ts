import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
} from '@angular/router';
import {
  Observable,
  EMPTY,
} from 'rxjs';
import {
  take,
  catchError,
  tap,
} from 'rxjs/operators';

import { daffUriTruncateQueryFragment } from '@daffodil/core/routing';
import {
  DaffBaseDoc,
  DaffDoc,
} from '@daffodil/docs-compiler/contract';

import { environment } from '../../../environments/environment';
import { daffioSetRouteBreadcrumbSchema } from '../../seo/breadcrumb/route';
import { DaffioDocsService } from '../services/docs.service';

@Injectable({
  providedIn: 'root',
})
export class DocsResolver<T extends DaffBaseDoc = DaffDoc>  {

  constructor(private docService: DaffioDocsService, private router: Router) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<T> {
    return this.docService
      .get<T>(daffUriTruncateQueryFragment(state.url))
      .pipe(
        take(1),
        tap((doc) => daffioSetRouteBreadcrumbSchema(environment.siteUrl, route, doc)),
        catchError(() => {
          this.router.navigate(['/404'], { skipLocationChange: true });
          return EMPTY;
        }),
      );
  }
}
