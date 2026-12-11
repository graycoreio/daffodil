import { makeEnvironmentProviders } from '@angular/core';

import { provideDaffDocsExampleContent } from '@daffodil/docs';

export const provideDaffDesignCheckboxExamplesContent = () => makeEnvironmentProviders(provideDaffDocsExampleContent(
  {
    id: 'basic-checkbox',
    component: () => import('./basic-checkbox/basic-checkbox.component').then(c => c.BasicCheckboxExampleComponent),
  },
  {
    id: 'checkbox-with-hint',
    component: () => import('./checkbox-with-hint/checkbox-with-hint.component').then(c => c.CheckboxWithHintExampleComponent),
  },
  {
    id: 'checkbox-with-error',
    component: () => import('./checkbox-with-error/checkbox-with-error.component').then(c => c.CheckboxWithErrorExampleComponent),
  },
  {
    id: 'required-checkbox',
    component: () => import('./required-checkbox/required-checkbox.component').then(c => c.RequiredCheckboxExampleComponent),
  },
  {
    id: 'disabled-checkbox',
    component: () => import('./disabled-checkbox/disabled-checkbox.component').then(c => c.DisabledCheckboxExampleComponent),
  },
  {
    id: 'checkbox-group',
    component: () => import('./checkbox-group/checkbox-group.component').then(c => c.CheckboxGroupExampleComponent),
  },
  {
    id: 'checkbox-group-orientations',
    component: () => import('./checkbox-group-orientations/checkbox-group-orientations.component').then(c => c.CheckboxGroupOrientationsExampleComponent),
  },
  {
    id: 'checkbox-group-with-hint',
    component: () => import('./checkbox-group-with-hint/checkbox-group-with-hint.component').then(c => c.CheckboxGroupWithHintExampleComponent),
  },
  {
    id: 'checkbox-group-with-error',
    component: () => import('./checkbox-group-with-error/checkbox-group-with-error.component').then(c => c.CheckboxGroupWithErrorExampleComponent),
  },
  {
    id: 'checkbox-group-with-signal-forms',
    component: () => import('./checkbox-group-with-signal-forms/checkbox-group-with-signal-forms.component').then(c => c.CheckboxGroupWithSignalFormsExampleComponent),
  },
));
