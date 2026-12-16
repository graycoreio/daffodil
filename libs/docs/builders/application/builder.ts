import { createBuilder } from '@angular-devkit/architect';

import { daffDocsApplicationBuilder } from './application.ts';
import type { DaffDocsApplicationBuilderOptions } from './schema.ts';

export type {
  DaffDocsApplicationBuilderOptions,
  DaffDocsApplicationDocsOptions,
} from './schema.ts';
export {
  daffDocsApplicationBuilder,
  type DaffDocsBuildApplication,
} from './application.ts';
export {
  DAFF_DOCS_APPLICATION_BUILDER,
  daffDocsApplicationOptions,
} from './options.ts';

export default createBuilder<DaffDocsApplicationBuilderOptions>((options, context) => daffDocsApplicationBuilder(options, context));
