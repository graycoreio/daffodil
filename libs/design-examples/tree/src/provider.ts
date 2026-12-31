import { makeEnvironmentProviders } from '@angular/core';

import { provideDaffDocsExampleContent } from '@daffodil/docs';

export const provideDaffDesignTreeExamplesContent = () => makeEnvironmentProviders(provideDaffDocsExampleContent(
  {
    id: 'basic-tree',
    component: () => import('./basic-tree/basic-tree.component').then(c => c.BasicTreeExampleComponent),
  },
  {
    id: 'grouped-tree',
    component: () => import('./grouped-tree/grouped-tree.component').then(c => c.GroupedTreeExampleComponent),
  },
));

