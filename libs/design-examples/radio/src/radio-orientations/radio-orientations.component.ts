import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

import { DAFF_RADIO_COMPONENTS } from '@daffodil/design/radio';

@Component({
  selector: 'radio-orientations-example',
  templateUrl: './radio-orientations.component.html',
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
export class RadioOrientationsExampleComponent {
  options = [
    { value: 'none', label: 'None' },
    { value: 'standard', label: 'Standard' },
    { value: 'premium', label: 'Premium' },
  ];
}
