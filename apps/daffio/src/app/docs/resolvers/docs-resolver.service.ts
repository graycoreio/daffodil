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
} from 'rxjs/operators';

import { daffUriTruncateQueryFragment } from '@daffodil/core/routing';
import {
  DaffBaseDoc,
  DaffDoc,
} from '@daffodil/docs-compiler/contract';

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
        catchError(() => {
          this.router.navigate(['/404'], { skipLocationChange: true });
          return EMPTY;
        }),
      );
  }
}
