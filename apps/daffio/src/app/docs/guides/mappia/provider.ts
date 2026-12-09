import { makeEnvironmentProviders } from '@angular/core';

import { provideDaffDocsExampleContent } from '@daffodil/docs';

/**
 * Lets guides embed the Mappia card with
 * `<daff-docs-example-viewer example="mappia" simple>`.
 */
export const provideDaffioMappiaExampleContent = () => makeEnvironmentProviders(provideDaffDocsExampleContent(
  {
    id: 'mappia',
    component: () => import('./mappia.component').then(c => c.DaffioMappiaComponent),
  },
));
