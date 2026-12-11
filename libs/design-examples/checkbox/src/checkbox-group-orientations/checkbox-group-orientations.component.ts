import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';
import {
  FormControl,
  ReactiveFormsModule,
} from '@angular/forms';

import { DaffOrientation } from '@daffodil/design';
import { DAFF_CHECKBOX_COMPONENTS } from '@daffodil/design/checkbox';
import { DAFF_FORM_FIELD_COMPONENTS } from '@daffodil/design/form-field';
import { DAFF_SELECT_COMPONENTS } from '@daffodil/design/select';

interface OrientationOption {
  value: DaffOrientation;
  label: string;
}

@Component({
  selector: 'checkbox-group-orientations-example',
  templateUrl: './checkbox-group-orientations.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_CHECKBOX_COMPONENTS,
    DAFF_FORM_FIELD_COMPONENTS,
    DAFF_SELECT_COMPONENTS,
    ReactiveFormsModule,
  ],
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    daff-form-field {
      max-width: 15rem;
      width: 100%;
    }
  `],
})
export class CheckboxGroupOrientationsExampleComponent {
  options: OrientationOption[] = [
    { value: 'vertical', label: 'Vertical' },
    { value: 'horizontal', label: 'Horizontal' },
  ];

  orientationControl = new FormControl<OrientationOption>(this.options[0], { nonNullable: true });
}
