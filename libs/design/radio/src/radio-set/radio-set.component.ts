import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
} from '@angular/core';

import { DaffRadioGroupComponent } from '../radio-group/radio-group.component';
import { DAFF_RADIO_GROUP } from '../radio-group/radio-group.token';

/**
 * A radio set groups radios so that users can select one of them.
 *
 * @deprecated in favor of {@link DaffRadioGroupComponent}. Deprecated in version 0.96.0. Will be removed in version 1.0.0.
 */
@Component({
  selector: 'daff-radio-set',
  templateUrl: '../radio-group/radio-group.component.html',
  styleUrl: '../radio-group/radio-group.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: DAFF_RADIO_GROUP, useExisting: forwardRef(() => DaffRadioSetComponent) },
  ],
})
export class DaffRadioSetComponent<T = unknown> extends DaffRadioGroupComponent<T> {}
