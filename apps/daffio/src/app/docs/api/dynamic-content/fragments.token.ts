import { createSingleInjectionToken } from '@daffodil/core';

import { DaffioDocsApiFragmentRegistry } from './fragment.type';

export const {
  /**
   * The fragments that draw the docs of each API role.
   */
  token: DAFFIO_DOCS_API_FRAGMENTS,
  /**
   * Provides the fragments that draw the docs of each API role.
   */
  provider: provideDaffioDocsApiFragments,
} = createSingleInjectionToken<DaffioDocsApiFragmentRegistry>('DAFFIO_DOCS_API_FRAGMENTS');
