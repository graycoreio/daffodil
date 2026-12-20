import { createSingleInjectionToken } from '@daffodil/core';

import { DAFFIO_DOCS_DESIGN_PATH } from '../../../../docs/paths';

export const {
  token: DAFFIO_DOCS_DESIGN_SECTION,
  provider: provideDaffioDocsDesignSection,
} = createSingleInjectionToken<string>('DAFFIO_DOCS_DESIGN_SECTION', { factory: () => DAFFIO_DOCS_DESIGN_PATH });
