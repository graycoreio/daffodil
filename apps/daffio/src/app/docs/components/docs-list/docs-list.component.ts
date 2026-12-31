import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Input,
} from '@angular/core';
import {
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import {
  BehaviorSubject,
  Observable,
  distinctUntilChanged,
  filter,
  map,
} from 'rxjs';

import {
  DaffTreeAppearance,
  DaffTreeData,
  DaffTreeRenderMode,
  DAFF_TREE_COMPONENTS,
  daffTransformTree,
} from '@daffodil/design/tree';
import { DaffDocsNavList } from '@daffodil/docs-compiler/contract';

const DEFAULT_ROUTER_LINK_ACTIVE_CONFIG: RouterLinkActive['routerLinkActiveOptions'] = {
  exact: true,
};

const visitForUrl = (url: string) => (guide: DaffDocsNavList): DaffTreeData<unknown> => ({
  id: guide.id,
  title: guide.title,
  url: guide.path || '',
  items: [],
  data: {},
  // Opening the active page up front renders it on the server, even when closed nodes are left out of the DOM.
  open: !guide.children?.length && guide.path === url,
});

@Component({
  selector: 'daffio-docs-list',
  templateUrl: './docs-list.component.html',
  styleUrl: './docs-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    RouterLink,
    DAFF_TREE_COMPONENTS,
    RouterLinkActive,
  ],
})
export class DaffioDocsListComponent {
  private router = inject(Router);
  private _list$ = new BehaviorSubject<DaffDocsNavList | null>(null);

  readonly ROUTER_LINK_ACTIVE_CONFIG = DEFAULT_ROUTER_LINK_ACTIVE_CONFIG;

  /**
   * The guide list to render
   */
  @Input()
  set list(val: DaffDocsNavList | null) {
    this._list$.next(val);
  }

  /**
   * Whether closed nodes of the list are rendered to the DOM.
   */
  @Input() renderMode: DaffTreeRenderMode = 'in-dom';

  /**
   * The visual style of the list.
   */
  @Input() appearance: DaffTreeAppearance = 'flush';

  /**
   * Whether the top-level entries that have children are shown as labels that are always open.
   */
  @Input() grouped = false;

  readonly tree$: Observable<DaffTreeData<unknown>> = this._list$.pipe(
    filter((list) => list !== null),
    distinctUntilChanged(),
    map((list) => daffTransformTree(list, visitForUrl(this.router.url.split(/[?#]/)[0]), 'children')),
  );
}
