import {
  InjectionToken,
  Signal,
} from '@angular/core';

/**
 * The parts of a radio group that its descendant radios use.
 */
export interface DaffRadioGroup<T = unknown> {
  /**
   * The value of the currently selected radio.
   */
  readonly value: Signal<T>;

  /**
   * Whether the whole radio group is disabled.
   */
  readonly disabled: Signal<boolean>;

  /**
   * The form element name shared by every radio in the group.
   */
  readonly groupName: Signal<string>;

  /**
   * The tabindex passed down to each radio.
   */
  readonly tabIndex: Signal<number>;

  /**
   * Selects the radio with the given value.
   */
  select(value: T): void;
}

/**
 * Allows radios to inject their parent radio group without
 * creating a circular import with the radio group component.
 */
export const DAFF_RADIO_GROUP = new InjectionToken<DaffRadioGroup>('DaffRadioGroup');
