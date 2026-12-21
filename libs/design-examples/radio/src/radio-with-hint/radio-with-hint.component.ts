import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';

import { DAFF_RADIO_COMPONENTS } from '@daffodil/design/radio';

@Component({
  selector: 'radio-with-hint-example',
  templateUrl: './radio-with-hint.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_RADIO_COMPONENTS,
  ],
})
export class RadioWithHintExampleComponent {
  methods = [
    { value: 'standard', label: 'Standard (5-7 business days)' },
    { value: 'express', label: 'Express (2-3 business days)' },
    { value: 'overnight', label: 'Overnight (next business day)' },
  ];

  selected = signal('standard');
}
