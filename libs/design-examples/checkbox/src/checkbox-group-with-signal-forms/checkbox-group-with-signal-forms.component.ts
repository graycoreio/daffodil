import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';
import {
  form,
  FormField,
  minLength,
} from '@angular/forms/signals';

import { DAFF_CHECKBOX_COMPONENTS } from '@daffodil/design/checkbox';

type Notification = 'email' | 'sms' | 'push';

interface Preferences {
  notifications: Notification[];
}

interface NotificationOption {
  value: Notification;
  label: string;
}

@Component({
  selector: 'checkbox-group-with-signal-forms-example',
  templateUrl: './checkbox-group-with-signal-forms.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_CHECKBOX_COMPONENTS,
    FormField,
  ],
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
  `],
})
export class CheckboxGroupWithSignalFormsExampleComponent {
  options: NotificationOption[] = [
    { value: 'email', label: 'Email' },
    { value: 'sms', label: 'Text message' },
    { value: 'push', label: 'Push notification' },
  ];

  preferences = signal<Preferences>({ notifications: []});

  preferencesForm = form(this.preferences, (path) => {
    minLength(path.notifications, 1, { message: 'Choose at least one notification.' });
  });
}
