import {
  AsyncPipe,
  NgComponentOutlet,
} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Type,
} from '@angular/core';
import {
  ActivatedRoute,
  RouterModule,
} from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import type { DaffioDocsDoc } from '../../../../../docs.config';
import { DaffioDocsDynamicContentComponentService } from '../../dynamic-content/dynamic-content-component.service';
import { DaffioDocsDocComponent } from '../../dynamic-content/dynamic-content-components.token';

@Component({
  selector: 'daffio-docs-page',
  templateUrl: './docs-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    RouterModule,
    NgComponentOutlet,
  ],
  providers: [
    DaffioDocsDynamicContentComponentService,
  ],
})
export class DaffioDocsPageComponent {
  constructor(
    private route: ActivatedRoute,
    private componentService: DaffioDocsDynamicContentComponentService,
  ) {}

  readonly doc$: Observable<DaffioDocsDoc> = this.route.data.pipe(map((data): DaffioDocsDoc => data['doc']));
  readonly component$: Observable<Type<DaffioDocsDocComponent>> = this.doc$.pipe(
    map((doc) => this.componentService.getComponent(doc)),
  );
}
