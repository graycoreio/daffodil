import { makeEnvironmentProviders } from '@angular/core';

import { provideDaffDocsExampleContent } from '@daffodil/docs';

export const provideDaffDesignYoutubePlayerExamplesContent = () => makeEnvironmentProviders(provideDaffDocsExampleContent(
  {
    id: 'basic-youtube-player',
    component: () => import('./basic-youtube-player/basic-youtube-player.component').then(c => c.BasicYoutubePlayerExampleComponent),
  },
));
