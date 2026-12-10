import { makeEnvironmentProviders } from '@angular/core';

import { provideDaffDocsExampleContent } from '@daffodil/docs';

export const provideDaffDesignRadioExamplesContent = () => makeEnvironmentProviders(provideDaffDocsExampleContent(
  {
    id: 'basic-radio',
    component: () => import('./basic-radio/basic-radio.component').then(c => c.BasicRadioExampleComponent),
  },
  {
    id: 'radio-orientations',
    component: () => import('./radio-orientations/radio-orientations.component').then(c => c.RadioOrientationsExampleComponent),
  },
  {
    id: 'radio-with-hint',
    component: () => import('./radio-with-hint/radio-with-hint.component').then(c => c.RadioWithHintExampleComponent),
  },
  {
    id: 'disabled-radio',
    component: () => import('./disabled-radio/disabled-radio.component').then(c => c.DisabledRadioExampleComponent),
  },
  {
    id: 'radio-with-forms',
    component: () => import('./radio-with-forms/radio-with-forms.component').then(c => c.RadioWithFormsExampleComponent),
  },
  {
    id: 'radio-with-signal-forms',
    component: () => import('./radio-with-signal-forms/radio-with-signal-forms.component').then(c => c.RadioWithSignalFormsExampleComponent),
  },
));
