import { ServerRoute } from '@angular/ssr';


import { DAFFIO_DOC_KIND_PATH_SEGMENT_MAP } from '../../../../docs/paths';
import { daffioDocsServerRoutes } from '../routing/server-routes';

const STOREFRONT_CHILD_SECTIONS = [
  DAFFIO_DOC_KIND_PATH_SEGMENT_MAP.COMPONENT,
];

export const docsStorefrontServerRoutes = (parent: string): Array<ServerRoute> => [
  ...STOREFRONT_CHILD_SECTIONS.flatMap((child) => daffioDocsServerRoutes(`${parent}/${child}`)),
  ...daffioDocsServerRoutes(parent, STOREFRONT_CHILD_SECTIONS),
];
