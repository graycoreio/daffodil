import { Provider } from '@angular/core';

import { DaffViewportService } from '../services/viewport.service';

/**
 * Provides a {@link DaffViewportService} scoped to a component and the `<daff-viewport>`
 * in its template, instead of the one provided in root.
 *
 * Add it to the `providers` of the component that renders the `<daff-viewport>` when
 * a page has more than one viewport, so that each one keeps its own state.
 *
 * @example Scoping a viewport to a component
 * ```ts
 * import {
 *   DAFF_VIEWPORT_COMPONENTS,
 *   DaffViewportService,
 *   provideDaffViewport,
 * } from '@daffodil/design/viewport';
 *
 * @Component({
 *   selector: 'my-component',
 *   templateUrl: './my-component.component.html',
 *   imports: [DAFF_VIEWPORT_COMPONENTS],
 *   providers: [provideDaffViewport()],
 * })
 * export class MyComponent {
 *   private viewportService = inject(DaffViewportService);
 * }
 * ```
 */
export const provideDaffViewport = (): Provider[] => [
  DaffViewportService,
];
