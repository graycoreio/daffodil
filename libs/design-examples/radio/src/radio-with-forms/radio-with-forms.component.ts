import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';
import {
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { DAFF_RADIO_COMPONENTS } from '@daffodil/design/radio';

@Component({
  selector: 'radio-with-forms-example',
  templateUrl: './radio-with-forms.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_RADIO_COMPONENTS,
    ReactiveFormsModule,
  ],
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
  `],
})
export class RadioWithFormsExampleComponent {
  methods = [
    { value: 'standard', label: 'Standard (5-7 business days)' },
    { value: 'express', label: 'Express (2-3 business days)' },
    { value: 'overnight', label: 'Overnight (next business day)' },
  ];

  methodControl = new FormControl<string>(null, Validators.required);
}
