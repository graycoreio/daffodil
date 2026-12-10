import { Directive } from '@angular/core';

/**
 * The label of a `<daff-checkbox-group>`. It describes what the checkboxes in the group have in common.
 *
 * ```html
 * <daff-checkbox-group>
 *   <daff-checkbox-group-label>Notifications</daff-checkbox-group-label>
 *   <daff-checkbox value="email">Email</daff-checkbox>
 * </daff-checkbox-group>
 * ```
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: 'daff-checkbox-group-label',
  host: {
    class: 'daff-checkbox-group-label',
  },
})
export class DaffCheckboxGroupLabelDirective {}
