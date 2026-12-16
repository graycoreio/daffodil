import {
  RenderMode,
  ServerRoute,
} from '@angular/ssr';

import { DaffDocKind } from '@daffodil/docs';

import { apiServerRoutes } from './api/api.server.routes';
import { docsDesignServerRoutes } from './design/design.server.routes';
import { explanationsServerRoutes } from './explanations/explanations.server.routes';
import { guidesServerRoutes } from './guides/guides.server.routes';
import { packagesServerRoutes } from './packages/packages.server.routes';
import { docsStorefrontServerRoutes } from './storefront/storefront.server.routes';
import {
  DAFFIO_DOCS_DESIGN_PATH,
  DAFFIO_DOCS_STOREFRONT_PATH,
  DAFFIO_DOC_KIND_PATH_SEGMENT_MAP,
} from '../../../docs/paths';

export const docsServerRoutes = (parent: string): Array<ServerRoute> => [
  {
    path: parent,
    renderMode: RenderMode.Prerender,
  },
  ...packagesServerRoutes(`${parent}/${DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.PACKAGE]}`),
  ...guidesServerRoutes(`${parent}/${DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.GUIDE]}`),
  ...explanationsServerRoutes(`${parent}/${DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.EXPLANATION]}`),
  ...apiServerRoutes(`${parent}/${DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.API]}`),
  ...docsDesignServerRoutes(`${parent}/${DAFFIO_DOCS_DESIGN_PATH}`),
  ...docsStorefrontServerRoutes(`${parent}/${DAFFIO_DOCS_STOREFRONT_PATH}`),
];
