import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

import { DAFF_CHECKBOX_COMPONENTS } from '@daffodil/design/checkbox';

@Component({
  selector: 'checkbox-group-with-hint-example',
  templateUrl: './checkbox-group-with-hint.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_CHECKBOX_COMPONENTS,
  ],
})
export class CheckboxGroupWithHintExampleComponent {}
