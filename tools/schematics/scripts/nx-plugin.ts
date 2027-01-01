import { copyFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as path from 'node:path';

export const name = 'daffodil-commerce-builder-schemas';

/**
 * The builders of `@daffodil/commerce` that take the options of a builder of `@angular/build`, by the name of that builder.
 */
const WRAPPED_BUILDERS = ['dev-server', 'unit-test', 'extract-i18n'];

/**
 * Copies the schemas of the wrapped Angular builders next to the builders before Nx runs tasks.
 *
 * In this repository, Nx loads the builders of `@daffodil/commerce` from their sources.
 * It reads the schema of the builder of every task of a run before it runs the first one.
 * The schemas are copies from the installed `@angular/build` that Git ignores,
 * so a target that uses one of these builders could otherwise not run on a new checkout.
 */
export const preTasksExecution = (
  _options: unknown,
  context: { workspaceRoot: string },
): void => {
  const angularBuild = path.dirname(createRequire(path.join(context.workspaceRoot, 'package.json')).resolve('@angular/build/package.json'));

  WRAPPED_BUILDERS.forEach((builder) => {
    copyFileSync(
      path.join(angularBuild, 'src', 'builders', builder, 'schema.json'),
      path.join(context.workspaceRoot, 'tools', 'schematics', 'versioning', `${builder}.schema.json`),
    );
  });
};
