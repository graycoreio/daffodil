import * as path from 'node:path';

import { daffDocsWriteBuilderSchemas } from './write-builder-schemas.ts';

export const name = 'daffodil-docs-builder-schemas';

/**
 * Writes the schemas of the docs builders before Nx runs tasks.
 *
 * Nx reads the schema of the builder of every task of a run before it runs the first one.
 * Git ignores the schemas, so a target that uses a docs builder, such as `@daffodil/daffio:build-app`,
 * could otherwise only be in a run after the `build-schemas` target had run.
 */
export const preTasksExecution = (
  _options: unknown,
  context: { workspaceRoot: string },
): void => {
  daffDocsWriteBuilderSchemas(path.join(context.workspaceRoot, 'libs', 'docs', 'builders'));
};
