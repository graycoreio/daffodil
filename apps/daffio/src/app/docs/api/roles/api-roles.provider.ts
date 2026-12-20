import { DaffDocsApiRole } from '@daffodil/docs-compiler/contract';

import { DaffioDocsApiDynamicContentFragmentService } from '../dynamic-content/fragment.service';
import { DaffioDocsApiFragmentRegistry } from '../dynamic-content/fragment.type';
import { provideDaffioDocsApiFragments } from '../dynamic-content/fragments.token';
import { DAFFIO_DOCS_API_BASE_FRAGMENTS } from './fragments/base';
import { DAFFIO_DOCS_API_DIRECTIVE_FRAGMENTS } from './fragments/directive';
import { DAFFIO_DOCS_API_FUNCTION_FRAGMENTS } from './fragments/function';
import { DAFFIO_DOCS_API_TYPE_FRAGMENTS } from './fragments/type';

/**
 * The fragments that draw the docs of each API role on daff.io.
 */
export const DAFFIO_DOCS_API_FRAGMENT_REGISTRY: DaffioDocsApiFragmentRegistry = {
  [DaffDocsApiRole.TYPE]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.INTERFACE]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.ENUM]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.CLASS]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.MODULE]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.SERVICE]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.PIPE]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.ACTION]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.ERROR]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.FACADE]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.MODEL_FACTORY]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.MOCK]: DAFFIO_DOCS_API_TYPE_FRAGMENTS,
  [DaffDocsApiRole.DIRECTIVE]: DAFFIO_DOCS_API_DIRECTIVE_FRAGMENTS,
  [DaffDocsApiRole.COMPONENT]: DAFFIO_DOCS_API_DIRECTIVE_FRAGMENTS,
  [DaffDocsApiRole.HELPER]: DAFFIO_DOCS_API_FUNCTION_FRAGMENTS,
  [DaffDocsApiRole.FUNCTION]: DAFFIO_DOCS_API_FUNCTION_FRAGMENTS,
  [DaffDocsApiRole.REDUCER]: DAFFIO_DOCS_API_FUNCTION_FRAGMENTS,
  [DaffDocsApiRole.PROVIDER]: DAFFIO_DOCS_API_FUNCTION_FRAGMENTS,
  [DaffDocsApiRole.GUARD]: DAFFIO_DOCS_API_BASE_FRAGMENTS,
  [DaffDocsApiRole.RESOLVER]: DAFFIO_DOCS_API_BASE_FRAGMENTS,
  [DaffDocsApiRole.SELECTOR]: DAFFIO_DOCS_API_BASE_FRAGMENTS,
  [DaffDocsApiRole.TOKEN]: DAFFIO_DOCS_API_BASE_FRAGMENTS,
  [DaffDocsApiRole.OPERATOR]: DAFFIO_DOCS_API_BASE_FRAGMENTS,
  [DaffDocsApiRole.CONSTANT]: DAFFIO_DOCS_API_BASE_FRAGMENTS,
};

export const daffioDocsApiRolesProvider = () => [
  provideDaffioDocsApiFragments(DAFFIO_DOCS_API_FRAGMENT_REGISTRY),
  DaffioDocsApiDynamicContentFragmentService,
];
