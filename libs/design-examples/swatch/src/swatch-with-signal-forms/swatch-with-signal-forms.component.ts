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

import { DaffErrorMessageComponent } from '@daffodil/design/form';
import { DAFF_SWATCH_COMPONENTS } from '@daffodil/design/swatch';

type ShirtColor = 'red' | 'green' | 'blue';

interface ShirtOptions {
  color: ShirtColor | null;
}

interface ShirtColorSwatch {
  value: ShirtColor;
  label: string;
  color: string;
}

@Component({
  selector: 'swatch-with-signal-forms-example',
  templateUrl: './swatch-with-signal-forms.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_SWATCH_COMPONENTS,
    DaffErrorMessageComponent,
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
export class SwatchWithSignalFormsExampleComponent {
  colors: ShirtColorSwatch[] = [
    { value: 'red', label: 'Red', color: '#ec0019' },
    { value: 'green', label: 'Green', color: '#00852e' },
    { value: 'blue', label: 'Blue', color: '#1f66ff' },
  ];

  shirt = signal<ShirtOptions>({ color: null });

  shirtForm = form(this.shirt, (path) => {
    required(path.color, { message: 'Please choose a color.' });
  });
}
