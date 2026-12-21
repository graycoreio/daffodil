import { BreakpointObserver } from '@angular/cdk/layout';
import {
  AsyncPipe,
  NgComponentOutlet,
} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  Injector,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  ChildrenOutletContexts,
  PRIMARY_OUTLET,
} from '@angular/router';
import {
  combineLatest,
  map,
  Observable,
  startWith,
  tap,
} from 'rxjs';

import {
  DaffBreakpoints,
  SERVER_SAFE_BREAKPOINT_OBSERVER,
} from '@daffodil/design';
import {
  DaffSidebarComponent,
  daffSidebarIsFloatingMode,
  DaffSidebarViewportComponent,
} from '@daffodil/design/sidebar';

import { DaffioSidebarRegistration } from '../../interfaces/registration.type';
import { DaffioSidebarService } from '../../services/sidebar.service';

@Component({
  selector: 'daffio-sidebar-viewport-container',
  templateUrl: './sidebar-viewport.component.html',
  styleUrls: ['./sidebar-viewport.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DaffSidebarViewportComponent,
    DaffSidebarComponent,
    AsyncPipe,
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

  injector = this._injector;
  readonly showSidebar = this.sidebarService.isOpen;
  readonly mode = toSignal(this.sidebarService.mode$, { requireSync: true });

  readonly component$: Observable<DaffioSidebarRegistration | undefined> = this.sidebarService.activeRegistration$.pipe(
    tap(() => {
      const outlet = this.childrenOutletContext.getContext(PRIMARY_OUTLET);
      this.injector = outlet?.injector
        ? Injector.create({
          parent: outlet.injector,
          providers: [
            { provide: ActivatedRoute, useValue: outlet.route },
          ],
        })
        : this._injector;
    }),
  );

  private readonly isBigTablet$ = this.breakpointObserver.observe(DaffBreakpoints.BIG_TABLET).pipe(
    startWith({ matches: true }),
    map((result) => result.matches),
  );

  readonly showSidebarHeader$: Observable<boolean> = combineLatest([
    this.component$,
    this.sidebarService.mode$,
    this.isBigTablet$,
  ]).pipe(
    map(([component, mode, isBigTablet]) => component?.header
      ? component.headerStrategy?.(isBigTablet, mode) ?? daffSidebarIsFloatingMode(mode)
      : false),
  );

  readonly showSidebarFooter$: Observable<boolean> = combineLatest([
    this.component$,
    this.sidebarService.mode$,
    this.isBigTablet$,
  ]).pipe(
    map(([component, mode, isBigTablet]) => component?.footer
      ? component.footerStrategy?.(isBigTablet, mode) ?? daffSidebarIsFloatingMode(mode)
      : false),
  );

  close() {
    this.sidebarService.close();
  }
}
