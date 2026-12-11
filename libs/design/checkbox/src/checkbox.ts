import {
  DaffErrorMessageComponent,
  DaffHintComponent,
} from '@daffodil/design/form';

import { DaffCheckboxComponent } from './checkbox/checkbox.component';
import { DaffCheckboxGroupComponent } from './checkbox-group/checkbox-group.component';
import { DaffCheckboxGroupLabelDirective } from './checkbox-group-label/checkbox-group-label.directive';
import { DaffCheckboxSetComponent } from './checkbox-set/checkbox-set.component';
import { DaffCheckboxControlValueAccessorDirective } from './cva/checkbox-cva.directive';

/**
 * @docs-private
 */
export const DAFF_CHECKBOX_COMPONENTS = <const> [
  DaffCheckboxComponent,
  DaffCheckboxGroupComponent,
  DaffCheckboxGroupLabelDirective,
  DaffCheckboxSetComponent,
  DaffCheckboxControlValueAccessorDirective,
  DaffHintComponent,
  DaffErrorMessageComponent,
];
