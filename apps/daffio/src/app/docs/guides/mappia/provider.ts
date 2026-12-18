import { makeEnvironmentProviders } from '@angular/core';

import { provideDaffDocsExampleContent } from '@daffodil/docs';

/**
 * Lets guides embed the Mappia card with
 * `<example name="mappia" simple></example>`.
 */
export const provideDaffioMappiaExampleContent = () => makeEnvironmentProviders(provideDaffDocsExampleContent(
  {
    id: 'mappia',
    component: () => import('./mappia.component').then(c => c.DaffioMappiaComponent),
  },
));
