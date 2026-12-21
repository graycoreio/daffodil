import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

import { DAFF_RADIO_COMPONENTS } from '@daffodil/design/radio';

@Component({
  selector: 'disabled-radio-example',
  templateUrl: './disabled-radio.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_RADIO_COMPONENTS,
  ],
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
  `],
})
export class DisabledRadioExampleComponent {
  methods = [
    { value: 'standard', label: 'Standard (5-7 business days)', available: true },
    { value: 'express', label: 'Express (2-3 business days)', available: true },
    { value: 'overnight', label: 'Overnight (next business day)', available: false },
  ];
}
