
import {
  ConfigurableFocusTrap,
  ConfigurableFocusTrapFactory,
} from '@angular/cdk/a11y';
import {
  Component,
  NgZone,
  ElementRef,
  ChangeDetectionStrategy,
  Inject,
  DOCUMENT,
  afterRenderEffect,
  input,
  output,
} from '@angular/core';
import { fromEvent } from 'rxjs';
import { filter } from 'rxjs/operators';

import {
  daffFocusableElementsSelector,
  DaffFocusStackService,
  DaffOpenable,
  DaffOpenableDirective,
} from '@daffodil/design';

import { isOpening } from './is-opening';
import {
  DaffSidebarAnimationState,
  getAnimationState,
} from '../animation/sidebar-animation-state';
import { DaffSidebarMode } from '../helper/sidebar-mode';
import { DaffSidebarSide } from '../helper/sidebar-side';

/**
 * DaffSidebarComponent is heavily based upon the work done by the `@angular/components`
 * team on `mat-drawer` and `mat-sidenav`. It's intended to be a simplified version
 * (with a different design) of `mat-drawer`.
 *
 * ```html
 * <daff-sidebar></daff-sidebar>
 * ```
 */
@Component({
  selector: 'daff-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{
    directive: DaffOpenableDirective,
    inputs: ['open'],
    outputs: ['toggled'],
  }],
  host: {
    class: 'daff-sidebar',
    '[class.side]': 'mode() === "side"',
    '[class.over]': 'mode() === "over"',
    '[class.under]': 'mode() === "under"',
    '[class.side-fixed]': 'mode() === "side-fixed"',
    '[class.left]': 'side() === "left"',
    '[class.right]': 'side() === "right"',
    '[class.open]': 'open()',
  },
})
export class DaffSidebarComponent implements DaffOpenable {
  /**
   * Event fired when `ESC` key is pressed when the sidebar has focus.
   */
  readonly escapePressed = output<void>();

  /**
   * What side of the viewport to show the sidebar on.
   */
  readonly side = input<DaffSidebarSide>('left');

  /**
   * The mode of the sidebar.
   */
  readonly mode = input<DaffSidebarMode>('side');

  /**
   * @docs-private
   *
   * The width of the sidebar.
   */
  get width() {
    return this._elementRef.nativeElement.offsetWidth;
  }

  /**
   * @docs-private
   */
  get open() {
    return this.openDirective.open;
  }

  constructor(
    private _elementRef: ElementRef<HTMLElement>,
    private _ngZone: NgZone,
    private _focusTrapFactory: ConfigurableFocusTrapFactory,
    private _focusStack: DaffFocusStackService,
    private openDirective: DaffOpenableDirective,
    @Inject(DOCUMENT) private _doc: any,
  ) {
    /**
     * Listen to `keydown` events outside the zone so that change detection is not run every
     * time a key is pressed. Instead we re-enter the zone only if the `ESC` key is pressed.
     *
     */
    this._ngZone.runOutsideAngular(() => {
      fromEvent<KeyboardEvent>(this._elementRef.nativeElement, 'keydown').pipe(
        filter(event => event.key === 'Escape'),
      ).subscribe(event => this._ngZone.run(() => {
        this.escapePressed.emit();
        event.stopPropagation();
      }));
    });
  }

  private _focusTrap: ConfigurableFocusTrap;

  private _animationState: DaffSidebarAnimationState;

  /**
   * Traps focus in the sidebar when it opens over or under the content,
   * and restores focus to the previously focused element when it closes.
   * This runs after render so that the sidebar is visible before it is focused.
   */
  private _trapFocus = afterRenderEffect(() => {
    const previous = this._animationState;
    const current = getAnimationState(this.openDirective.open(), this.mode());
    this._animationState = current;

    if(previous === current) {
      return;
    }

    if(isOpening(previous, current)) {
      this._focusTrap = this._focusTrapFactory.create(this._elementRef.nativeElement);

      const focusableChild = (<HTMLElement>this._elementRef.nativeElement.querySelector(daffFocusableElementsSelector));

      this._focusStack.push(this._doc.activeElement);

      if(focusableChild) {
        focusableChild.focus();
      } else {
        this._elementRef.nativeElement.tabIndex = 0;
        this._elementRef.nativeElement.focus();
      }
    } else if(this._focusTrap) {
      this._focusTrap.destroy();
      this._focusTrap = undefined;
      this._focusStack.pop();
    }
  });

  /**
   * Reveal the contents of the sidebar.
   */
  reveal() {
    this.openDirective.reveal();
  }

  /**
   * Hide the contents of the sidebar.
   */
  hide() {
    this.openDirective.hide();
  }

  /**
   * Toggle the visibility of the sidebar.
   */
  toggle() {
    this.openDirective.toggle();
  }
}
