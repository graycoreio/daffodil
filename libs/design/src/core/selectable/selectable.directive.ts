import {
  ChangeDetectorRef,
  Directive,
  EventEmitter,
  Input,
  Output,
  booleanAttribute,
} from '@angular/core';

import { DaffSelectable } from '../selectable/selectable';

/**
 * Enforces consistent use of the selected state.
 */
@Directive({
  selector: '[daffSelected]',
  host: {
    '[class.daff-selected]': 'selected',
  },
})

export class DaffSelectableDirective implements DaffSelectable {
  /**
   * Whether the component is selected.
   */
  @Input({ transform: booleanAttribute }) selected = false;

  /**
   * An event that fires after the component becomes selected.
   */
  @Output() becameSelected: EventEmitter<void> = new EventEmitter<void>();

  constructor(private cd: ChangeDetectorRef) {}

  /**
   * Selects the component and emits the `becameSelected` event.
   */
  select() {
    this.selected = true;
    this.becameSelected.emit();
    this.cd.markForCheck();
    return this;
  }

  /**
   * Deselects the component.
   */
  deselect() {
    this.selected = false;
    this.cd.markForCheck();
    return this;
  }
}
