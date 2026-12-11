import {
  InjectionToken,
  Signal,
} from '@angular/core';

/**
 * The parts of a checkbox group that its checkboxes use.
 */
export interface DaffCheckboxGroup<T = unknown> {
  /**
   * The values of the checked checkboxes.
   */
  readonly value: Signal<T[]>;

  /**
   * Whether the whole group is disabled.
   */
  readonly disabled: Signal<boolean>;

  /**
   * Whether the checkbox with the given value is checked.
   */
  isChecked(value: T): boolean;

  /**
   * Adds the given value to the group's value when `checked` is true and removes it otherwise.
   */
  toggle(value: T, checked: boolean): void;
}

/**
 * Allows checkboxes to inject their parent checkbox group without
 * creating a circular import with the checkbox group component.
 */
export const DAFF_CHECKBOX_GROUP = new InjectionToken<DaffCheckboxGroup>('DaffCheckboxGroup');
