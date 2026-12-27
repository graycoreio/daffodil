import {
  RenderMode,
  ServerRoute,
} from '@angular/ssr';

import { homeServerRoute } from './content/home/home.server.routes';
import { landingServerRoutes } from './content/landing/landing.server.routes';
import { notFoundServerRoutes } from './content/not-found/not-found.server.routes';
import { supportServerRoutes } from './content/support/support.server.routes';
import { docsServerRoutes } from './docs/docs.server.routes';
import { DAFFIO_DOCS_PATH } from '../../docs/paths';

export const serverRoutes: Array<ServerRoute> = [
  homeServerRoute,
  ...docsServerRoutes(DAFFIO_DOCS_PATH),
  ...supportServerRoutes('support'),
  ...notFoundServerRoutes('404'),
  ...landingServerRoutes,
  {
    path: '**',
    renderMode: RenderMode.Client,
  },
];
