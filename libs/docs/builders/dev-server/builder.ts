import { createBuilder } from '@angular-devkit/architect';

import { daffDocsDevServerBuilder } from './dev-server.ts';
import type { DaffDocsDevServerBuilderOptions } from './schema.ts';

export type { DaffDocsDevServerBuilderOptions } from './schema.ts';
export {
  daffDocsDevServerBuilder,
  type DaffDocsStartDevServer,
} from './dev-server.ts';
export {
  daffDocsStartDocsWorker,
  type DaffDocsServedConfig,
  type DaffDocsStartDocs,
  type DaffDocsThread,
  type DaffDocsThreadEvents,
} from './docs-thread.ts';

export default createBuilder<DaffDocsDevServerBuilderOptions>((options, context) => daffDocsDevServerBuilder(options, context));
