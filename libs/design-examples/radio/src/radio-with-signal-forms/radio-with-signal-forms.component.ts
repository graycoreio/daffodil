import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';
import {
  form,
  FormField,
  required,
} from '@angular/forms/signals';

import { DAFF_RADIO_COMPONENTS } from '@daffodil/design/radio';

type ShippingMethod = 'standard' | 'express' | 'overnight';

interface ShippingOptions {
  method: ShippingMethod | null;
}

interface ShippingMethodRadio {
  value: ShippingMethod;
  label: string;
}

@Component({
  selector: 'radio-with-signal-forms-example',
  templateUrl: './radio-with-signal-forms.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_RADIO_COMPONENTS,
    FormField,
  ],
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
  `],
})
export class RadioWithSignalFormsExampleComponent {
  methods: ShippingMethodRadio[] = [
    { value: 'standard', label: 'Standard (5-7 business days)' },
    { value: 'express', label: 'Express (2-3 business days)' },
    { value: 'overnight', label: 'Overnight (next business day)' },
  ];

  shipping = signal<ShippingOptions>({ method: null });

  shippingForm = form(this.shipping, (path) => {
    required(path.method, { message: 'Please choose a shipping method.' });
  });
}
