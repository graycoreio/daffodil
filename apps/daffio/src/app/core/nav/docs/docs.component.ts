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
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import {
  Observable,
  map,
} from 'rxjs';

import { DaffLogoModule } from '@daffodil/branding';
import { DaffIconButtonComponent } from '@daffodil/design/button';
import { DaffRouterDataService } from '@daffodil/router';
import { DaffSfThemeToggleComponent } from '@daffodil/storefront/theme-toggle';

import { DaffioHeaderComponent } from '../../header/components/header/header.component';
import { DaffioHeaderItemDirective } from '../../header/components/header-item/header-item.directive';
import { DaffioRouteData } from '../../router/route.type';
import { DaffioSidebarService } from '../../sidebar/services/sidebar.service';
import { isComponent } from '../../utils/is-component';
import { DAFFIO_NAV_SIDEBAR_ID } from '../header/sidebar-id';
import { DaffioNavLink } from '../link/type';

@Component({
  selector: 'daffio-docs-nav-container',
  templateUrl: './docs.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DaffioHeaderComponent,
    DaffioHeaderItemDirective,
    RouterLink,
    DaffLogoModule,
    DaffIconButtonComponent,
    FaIconComponent,
    AsyncPipe,
    NgComponentOutlet,
    RouterLinkActive,
    DaffSfThemeToggleComponent,
  ],
})
export class DaffioDocsNavContainer {
  readonly isComponent = isComponent;
  faBars = faBars;

  constructor(
    private routerData: DaffRouterDataService<DaffioRouteData>,
    private sidebarService: DaffioSidebarService,
  ) {}

  readonly links$: Observable<Array<DaffioNavLink | Type<unknown>>> = this.routerData.data$.pipe(
    map((data) => data.daffioNavLinks ?? []),
  );

  openSidebar() {
    this.sidebarService.open(DAFFIO_NAV_SIDEBAR_ID);
  }
}
