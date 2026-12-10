import {
  Injectable,
  signal,
} from '@angular/core';

import { DaffSidebarSide } from '@daffodil/design/sidebar';

import { DaffViewportState } from './viewport.state';

/**
 * Holds the state of a viewport and opens, closes, and toggles its sidebars.
 *
 * The service is provided in root. Use {@link provideDaffViewport} to give a
 * component and the viewport in its template their own instance.
 *
 * @example Opening a sidebar
 * ```ts
 * import { DaffViewportService } from '@daffodil/design/viewport';
 *
 * export class MyComponent {
 *   private viewportService = inject(DaffViewportService);
 *
 *   openSidebar() {
 *     this.viewportService.open('left');
 *   }
 * }
 * ```
 */
@Injectable({
  providedIn: 'root',
})
export class DaffViewportService {
  private _state = signal<DaffViewportState>({
    sidebar: {
      left: undefined,
      right: undefined,
    },
  });

  /**
   * The current state of the viewport.
   */
  readonly state = this._state.asReadonly();

  /**
   * Opens the sidebar on the given side.
   */
  open(side: DaffSidebarSide): void {
    this.setOpen(side, true);
  }

  /**
   * Closes the sidebar on the given side.
   */
  close(side: DaffSidebarSide): void {
    this.setOpen(side, false);
  }

  /**
   * Opens the sidebar on the given side if it is closed, and closes it if it is open.
   * A side that has never been opened or closed through the service is treated as closed.
   */
  toggle(side: DaffSidebarSide): void {
    this.setOpen(side, !this._state().sidebar[side]?.open);
  }

  private setOpen(side: DaffSidebarSide, open: boolean): void {
    this._state.update((state) => ({
      ...state,
      sidebar: {
        ...state.sidebar,
        [side]: {
          ...state.sidebar[side],
          open,
        },
      },
    }));
  }
}
