import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
} from '@angular/router';
import {
  filter,
  map,
  startWith,
} from 'rxjs';

import { DaffioDocsListComponent } from '../../../components/docs-list/docs-list.component';
import { useDaffioNavList } from '../../../composables/nav-index';
import {
  DaffioDocsPackageSelectComponent,
  DaffioDocsPackageSelectOption,
} from '../../components/package-select/package-select.component';
import {
  daffioDocsFindPackage,
  daffioDocsPackageGuideList,
  daffioDocsPackagePath,
} from '../../helpers/package-nav';

const stripQueryAndFragment = (url: string): string => url.split(/[?#]/)[0];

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
  private index = toSignal(useDaffioNavList().list, { initialValue: null });
  private path = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => stripQueryAndFragment(this.router.url)),
      startWith(stripQueryAndFragment(this.router.url)),
    ),
    { requireSync: true },
  );

  private readonly entries = computed(() => (this.index()?.children ?? []).map((pkg) => ({
    pkg,
    option: <DaffioDocsPackageSelectOption>{ title: pkg.title, path: daffioDocsPackagePath(pkg) },
  })));

  private readonly current = computed(() => {
    const index = this.index();
    const pkg = index ? daffioDocsFindPackage(index, this.path()) : null;

    return this.entries().find((entry) => entry.pkg === pkg) ?? null;
  });

  /**
   * Every package, for the select.
   */
  readonly packages = computed(() => this.entries().map((entry) => entry.option));

  /**
   * The package of the current page.
   */
  readonly selected = computed(() => this.current()?.option ?? null);

  /**
   * The guides of the package of the current page.
   */
  readonly list = computed(() => {
    const current = this.current();

    return current ? daffioDocsPackageGuideList(current.pkg) : null;
  });

  /**
   * Goes to the first page of a package.
   */
  navigate(option: DaffioDocsPackageSelectOption) {
    this.router.navigateByUrl(option.path);
  }
}
