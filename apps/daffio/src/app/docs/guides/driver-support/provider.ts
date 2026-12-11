import { makeEnvironmentProviders } from '@angular/core';

import { provideDaffDocsExampleContent } from '@daffodil/docs';

/**
 * Lets guides embed the driver support table with
 * `<daff-docs-example-viewer example="driver-support" simple>`.
 */
export const provideDaffioDriverSupportExampleContent = () => makeEnvironmentProviders(provideDaffDocsExampleContent(
  {
    id: 'driver-support',
    component: () => import('./driver-support.component').then(c => c.DaffioDriverSupportComponent),
  },
));
