import { Type } from '@angular/core';

/**
 * A component that is loaded only when it's needed, so its code isn't included in the initial bundle.
 *
 * @example Defining a lazy component
 * ```ts
 * const lazyPanelContent: DaffLazyComponent = {
 *   import: () => import('./panel-content.component').then((m) => m.PanelContentComponent),
 * };
 * ```
 */
export interface DaffLazyComponent {
  /**
   * Loads the component and returns it.
   */
  import: () => Promise<Type<unknown>>;
};
