import { createBuilder } from '@angular-devkit/architect';

import { daffDocsCompileBuilder } from './compile.ts';
import type { DaffDocsCompileBuilderOptions } from './schema.ts';

export type { DaffDocsCompileBuilderOptions } from './schema.ts';
export { daffDocsCompileBuilder } from './compile.ts';

export default createBuilder<DaffDocsCompileBuilderOptions>((options, context) => daffDocsCompileBuilder(options, context));
