import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import {
  ActivatedRoute,
  Router,
} from '@angular/router';
import {
  Observable,
  map,
} from 'rxjs';

import { DAFF_PAGINATOR_COMPONENTS } from '@daffodil/design/paginator';

@Component({
  selector: 'link-paginator-example',
  templateUrl: './link-paginator.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_PAGINATOR_COMPONENTS,
    AsyncPipe,
  ],
})
export class LinkPaginatorExampleComponent {
  private route = inject(ActivatedRoute);

  numberOfPages = 15;
  // link to the current page so the example works wherever it's rendered
  url = inject(Router).url.split(/[?#]/)[0];
  queryParam = 'currentPage';

  get currentPage$(): Observable<number> {
    return this.route.queryParamMap.pipe(
      map((qps) => Number(qps.get(this.queryParam) ?? 1)),
    );
  }
}
