import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';

import {
  DaffSidebarComponent,
  DaffSidebarHeaderComponent,
} from '@daffodil/design/sidebar';

import { getDaffViewportSidebarAnimationState } from './animation/get-viewport-sidebar-animation-state';
import { DaffViewportBackdropComponent } from './backdrop/backdrop.component';
import {
  DaffNavPlacement,
  DaffNavPlacementEnum,
} from './helpers/nav-placement';
import { daffViewportBackdropInteractable } from './helpers/viewport-backdrop-interactable';
import { daffViewportContentShift } from './helpers/viewport-content-shift';
import { daffViewportContentPadding } from './helpers/viewport-padding';
import { DaffViewportService } from './services/viewport.service';

/**
 * The viewport is the page-level layout container. It positions a nav, the page content,
 * a footer, and any {@link DaffSidebarComponent} rendered within it.
 *
 * By default, the viewport opens and closes its sidebars from the state held in
 * {@link DaffViewportService}. Set `stateless` to manage the sidebars yourself.
 *
 * ```html
 * <daff-viewport>
 *   <daff-sidebar></daff-sidebar>
 *   <div>Page content</div>
 * </daff-viewport>
 * ```
 */
@Component({
  selector: 'daff-viewport',
  templateUrl: './viewport.component.html',
  styleUrl: './viewport.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'daff-viewport',
    '[class.beside]': 'navPlacement() === "beside"',
    '[class.above]': 'navPlacement() === "above"',
    '[class]': '_animationClass()',
    '[class.pad-left]': '_isPaddedLeft()',
    '[class.pad-right]': '_isPaddedRight()',
    '[style.--daff-viewport-content-shift.px]': '_contentShift()',
  },
  imports: [
    DaffViewportBackdropComponent,
  ],
})
export class DaffViewportComponent {

  /**
   * The placement of the nav in relation to the sidebar. Note that this is really only available when there is a `side-fixed` sidebar.
   */
  navPlacement = input<DaffNavPlacement>(DaffNavPlacementEnum.ABOVE);

  /**
   * The list of sidebars in the viewport.
   *
   * @docs-private
   */
  sidebars = contentChildren(DaffSidebarComponent);

  /**
   * The list of sidebar headers in the viewport.
   *
   * @docs-private
   */
  sidebarHeaders = contentChildren(DaffSidebarHeaderComponent, { descendants: true });

  /**
   * Event fired when the backdrop is clicked. A stateful viewport closes its open sidebars
   * before this fires. In a `stateless` viewport, use it to close the sidebar yourself.
   */
  backdropClicked = output<void>();

  /**
   * Whether the viewport leaves sidebar state to you.
   *
   * When `false` (the default), the viewport opens and closes its sidebars from
   * {@link DaffViewportService} and closes them when the backdrop is clicked, `ESC` is pressed,
   * or a sidebar header's dismiss button is clicked.
   *
   * When `true`, the viewport ignores {@link DaffViewportService}. Bind `open` on each sidebar
   * and respond to `backdropClicked`, `escapePressed`, and `closeSidebar` yourself.
   */
  stateless = input(false);

  /**
   * @docs-private
   */
  protected _animationClass = computed<string>(() => getDaffViewportSidebarAnimationState(this.sidebars()));

  /**
   * @docs-private
   */
  protected _isPaddedLeft = computed<boolean>(() => daffViewportContentPadding(this.sidebars(), 'left'));

  /**
   * @docs-private
   */
  protected _isPaddedRight = computed<boolean>(() => daffViewportContentPadding(this.sidebars(), 'right'));

  /**
   * @docs-private
   */
  protected _contentShift = computed<number>(() => daffViewportContentShift(this.sidebars()));

  /**
   * Whether the backdrop is interactable. The backdrop is shown and clickable
   * whenever an `over` or `under` sidebar is open.
   *
   * @docs-private
   */
  protected _backdropInteractable = computed<boolean>(() => daffViewportBackdropInteractable(this.sidebars()));

  /**
   * The backdrop rendered while a sidebar is open.
   *
   * @docs-private
   */
  backdrop = viewChild(DaffViewportBackdropComponent);

  constructor(
    private viewportService: DaffViewportService,
  ) {
    effect(() => {
      if(this.stateless()) {
        return;
      }
      const state = this.viewportService.state();
      const leftSidebar = this.sidebars().find((e) => e.side === 'left');
      const rightSidebar = this.sidebars().find((e) => e.side === 'right');
      if(leftSidebar && state.sidebar.left) {
        leftSidebar.open.set(state.sidebar.left.open);
      }
      if(rightSidebar && state.sidebar.right) {
        rightSidebar.open.set(state.sidebar.right.open);
      }
    });

    effect((onCleanup) => {
      if(this.stateless()) {
        return;
      }
      const subscriptions = this.sidebars().map((sidebar) =>
        sidebar.escapePressed.subscribe(() => {
          this.viewportService.close(sidebar.side);
        }),
      );
      onCleanup(() => subscriptions.forEach((subscription) => subscription.unsubscribe()));
    });

    effect((onCleanup) => {
      if(this.stateless()) {
        return;
      }
      const subscriptions = this.sidebarHeaders().map((header) =>
        header.closeSidebar.subscribe((side) => {
          this.viewportService.close(side);
        }),
      );
      onCleanup(() => subscriptions.forEach((subscription) => subscription.unsubscribe()));
    });

    effect((onCleanup) => {
      const backdrop = this.backdrop();
      if(backdrop) {
        const subscription = backdrop.backdropClicked.subscribe(() => {
          if(!this.stateless()) {
            const state = this.viewportService.state();
            if(state.sidebar.left?.open) {
              this.viewportService.close('left');
            }
            if(state.sidebar.right?.open) {
              this.viewportService.close('right');
            }
          }
          this.backdropClicked.emit();
        });
        onCleanup(() => subscription.unsubscribe());
      }
    });
  }

}
