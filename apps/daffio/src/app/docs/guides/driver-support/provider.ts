import { makeEnvironmentProviders } from '@angular/core';

import { provideDaffDocsExampleContent } from '@daffodil/docs';

/**
 * Lets guides embed the driver support table with
 * `<example name="driver-support" simple>`.
 */
export const provideDaffioDriverSupportExampleContent = () => makeEnvironmentProviders(provideDaffDocsExampleContent(
  {
    id: 'driver-support',
    component: () => import('./driver-support.component').then(c => c.DaffioDriverSupportComponent),
  },
));
