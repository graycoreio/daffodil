import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

import {
  DaffDocsNavIndex,
  DaffDocsNavList,
} from '@daffodil/docs-compiler/contract';
import { DaffRouterDataService } from '@daffodil/router';

import { DaffioRouteData } from '../../../../core/router/route.type';
import { DaffioDocsListComponent } from '../../../components/docs-list/docs-list.component';
import {
  DaffioDocsPackageSelectComponent,
  DaffioDocsPackageSelectOption,
} from '../../components/package-select/package-select.component';

/**
 * The sidebar of a package guide.
 * It shows a select of every package and the guides of the package of the current page.
 */
@Component({
  selector: 'daffio-docs-packages-list-container',
  templateUrl: './docs-list.component.html',
  styleUrl: './docs-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DaffioDocsListComponent,
    DaffioDocsPackageSelectComponent,
  ],
})
export class DaffioDocsPackagesListContainer {
  private router = inject(Router);
  private data = toSignal(inject<DaffRouterDataService<DaffioRouteData>>(DaffRouterDataService).data$, { initialValue: null });

  private readonly entries = computed(() => (<DaffDocsNavIndex | undefined>this.data()?.['index'])?.children.map((pkg) => ({
    id: pkg.id,
    option: <DaffioDocsPackageSelectOption>{ title: pkg.title, path: pkg.path },
  })) ?? []);

  /**
   * Every package, for the select.
   */
  readonly packages = computed(() => this.entries().map((entry) => entry.option));

  /**
   * The guides of the package of the current page.
   * A page that is not in a package has none.
   */
  readonly list = computed<DaffDocsNavList | null>(() => this.data()?.['packageIndex'] ?? null);

  /**
   * The package of the current page.
   */
  readonly selected = computed(() => {
    const id = this.list()?.id;

    return this.entries().find((entry) => entry.id === id)?.option ?? null;
  });

  /**
   * Goes to the first page of a package.
   */
  navigate(option: DaffioDocsPackageSelectOption) {
    this.router.navigateByUrl(option.path);
  }
}
