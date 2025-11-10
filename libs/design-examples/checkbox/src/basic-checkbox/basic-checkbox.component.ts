import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

import { DAFF_CHECKBOX_COMPONENTS } from '@daffodil/design/checkbox';

@Component({
  selector: 'basic-checkbox-example',
  templateUrl: './basic-checkbox.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_CHECKBOX_COMPONENTS,
  ],
})
export class BasicCheckboxExampleComponent {}
