import { BreakpointObserver } from '@angular/cdk/layout';
import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Inject,
  Injector,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  ChildrenOutletContexts,
  PRIMARY_OUTLET,
} from '@angular/router';
import { map } from 'rxjs';

import {
  DaffBreakpoints,
  SERVER_SAFE_BREAKPOINT_OBSERVER,
} from '@daffodil/design';
import {
  DaffSidebarComponent,
  daffSidebarIsFloatingMode,
  DaffSidebarViewportComponent,
} from '@daffodil/design/sidebar';

import { DaffioSidebarService } from '../../services/sidebar.service';

@Component({
  selector: 'daffio-sidebar-viewport-container',
  templateUrl: './sidebar-viewport.component.html',
  styleUrls: ['./sidebar-viewport.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DaffSidebarViewportComponent,
    DaffSidebarComponent,
    NgComponentOutlet,
  ],
})
export class DaffioSidebarViewportContainer {
  constructor(
    private sidebarService: DaffioSidebarService,
    @Inject(SERVER_SAFE_BREAKPOINT_OBSERVER) private breakpointObserver: BreakpointObserver,
    private childrenOutletContext: ChildrenOutletContexts,
    private _injector: Injector,
  ) { }

  readonly showSidebar = this.sidebarService.isOpen;
  readonly mode = toSignal(this.sidebarService.mode$, { requireSync: true });
  readonly registration = toSignal(this.sidebarService.activeRegistration$);

  private readonly isBigTablet = toSignal(
    this.breakpointObserver.observe(DaffBreakpoints.BIG_TABLET).pipe(map((result) => result.matches)),
    { initialValue: true },
  );

  /**
   * The injector for the registration's components. It is rebuilt whenever the registration changes,
   * so that they can inject the route of the primary outlet.
   */
  readonly injector = computed(() => {
    this.registration();
    const outlet = this.childrenOutletContext.getContext(PRIMARY_OUTLET);
    return outlet?.injector
      ? Injector.create({
        parent: outlet.injector,
        providers: [
          { provide: ActivatedRoute, useValue: outlet.route },
        ],
      })
      : this._injector;
  });

  readonly showSidebarHeader = computed(() => {
    const registration = this.registration();
    return registration?.header
      ? registration.headerStrategy?.(this.isBigTablet(), this.mode()) ?? daffSidebarIsFloatingMode(this.mode())
      : false;
  });

  readonly showSidebarFooter = computed(() => {
    const registration = this.registration();
    return registration?.footer
      ? registration.footerStrategy?.(this.isBigTablet(), this.mode()) ?? daffSidebarIsFloatingMode(this.mode())
      : false;
  });

  close() {
    this.sidebarService.close();
  }
}
