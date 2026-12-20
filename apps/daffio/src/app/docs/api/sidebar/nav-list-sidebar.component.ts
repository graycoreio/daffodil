import {
  AsyncPipe,
  isPlatformServer,
} from '@angular/common';
import {
  Component,
  ChangeDetectionStrategy,
  inject,
  PLATFORM_ID,
} from '@angular/core';

import { DaffTreeRenderMode } from '@daffodil/design/tree';
import { DaffDocsApiNavList } from '@daffodil/docs-compiler/contract';

import { DaffioDocsListComponent } from '../../components/docs-list/docs-list.component';
import { useDaffioNavList } from '../../composables/nav-index';

@Component({
  template: `
    <daffio-docs-list [list]="list$ | async" [renderMode]="renderMode"></daffio-docs-list>
  `,
  imports: [
    DaffioDocsListComponent,
    AsyncPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DaffioApiNavListSidebarContainer {
  list$ = useDaffioNavList<DaffDocsApiNavList>().list;

  /**
   * The API index has thousands of nodes, so closed nodes are left out of the prerendered pages.
   * The browser needs them in the DOM so that a symbol can open its ancestors when it becomes active.
   */
  readonly renderMode: DaffTreeRenderMode = isPlatformServer(inject(PLATFORM_ID)) ? 'not-in-dom' : 'in-dom';
}
