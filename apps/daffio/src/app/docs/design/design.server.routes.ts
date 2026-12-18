import { ServerRoute } from '@angular/ssr';

import { DaffDocKind } from '@daffodil/docs';

import { DAFFIO_DOC_KIND_PATH_SEGMENT_MAP } from '../../../../docs/paths';
import { daffioDocsServerRoutes } from '../routing/server-routes';

const DESIGN_CHILD_SECTIONS = [
  DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.COMPONENT],
  'behaviors',
];

export const docsDesignServerRoutes = (parent: string): Array<ServerRoute> => [
  ...DESIGN_CHILD_SECTIONS.flatMap((child) => daffioDocsServerRoutes(`${parent}/${child}`)),
  ...daffioDocsServerRoutes(parent, DESIGN_CHILD_SECTIONS),
];
