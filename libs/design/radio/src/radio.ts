import {
  DaffErrorMessageComponent,
  DaffFormFieldLabelDirective,
  DaffHintComponent,
} from '@daffodil/design/form';

import { DaffRadioComponent } from './radio/radio.component';
import { DaffRadioGroupComponent } from './radio-group/radio-group.component';
import { DaffRadioSetComponent } from './radio-set/radio-set.component';
/**
 * @docs-private
 */
export const DAFF_RADIO_COMPONENTS = <const> [
  DaffRadioComponent,
  DaffRadioGroupComponent,
  DaffRadioSetComponent,
  DaffFormFieldLabelDirective,
  DaffHintComponent,
  DaffErrorMessageComponent,
];
