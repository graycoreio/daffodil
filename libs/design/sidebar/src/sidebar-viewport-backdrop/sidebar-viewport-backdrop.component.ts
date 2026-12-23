import {
  Component,
  Output,
  EventEmitter,
  Input,
  ChangeDetectionStrategy,
  HostListener,
  HostBinding,
} from '@angular/core';

@Component({
  selector: 'daff-sidebar-viewport-backdrop',
  template: '<ng-content></ng-content>',
  styleUrls: ['./sidebar-viewport-backdrop.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DaffSidebarViewportBackdropComponent {
  /**
   * Determines whether or not the backdrop is transparent.
   */
  @Input() @HostBinding('class.transparent') transparent = false;

  /**
   * Determines whether or not the backdrop is interactable. A non-interactable
   * backdrop is faded out and ignores pointer events.
   */
  @Input() @HostBinding('class.interactable') interactable = true;

  /**
   * Boolean property that determines whether or not the
   * backdrop should fill up its containing window.
   */
  @Input() @HostBinding('class.fullscreen') fullscreen = false;

  /**
   * Output event triggered when the backdrop is clicked.
   */
  @Output() backdropClicked: EventEmitter<void> = new EventEmitter<void>();

  /**
   * @docs-private
   */
  @HostListener('click')
  onBackdropClicked(): void {
    this.backdropClicked.emit();
  }
}
