import {
  type BuilderContext,
  type BuilderOutput,
  createBuilder,
} from '@angular-devkit/architect';
import type { JsonObject } from '@angular-devkit/core';
import { generate } from '@graphql-codegen/cli';
import { resolve } from 'node:path';

interface Options extends JsonObject {
  schema: string;
  path: string;
  typesPrefix: string;
}

const success = () => ({ success: true });
const failure = (error: unknown) => ({
  success: false,
  error: String(error),
});
const noopPromise: Promise<{success: boolean}> = Promise.resolve(success());

export default createBuilder(generateTypesBuilder);

/**
 * Generates the TypeScript types of a GraphQL schema.
 * The file only has types: an enum of the schema is a union of strings.
 * The `__typename` of each object type is required, as a GraphQL client such as Apollo adds it to every selection.
 */
function generateTypesBuilder(
  options: Options,
  context: BuilderContext,
): Promise<BuilderOutput> {
  return options.schema && options.path ? generate({
    schema: /^https?:\/\//.test(options.schema) ? options.schema : resolve(context.workspaceRoot, options.schema),
    generates: {
      [resolve(context.workspaceRoot, options.path)]: {
        plugins: ['typescript'],
        config: {
          typesPrefix: options.typesPrefix,
          declarationKind: 'interface',
          enumsAsTypes: true,
          nonOptionalTypename: true,
        },
      },
    },
  }).then(success, failure) : noopPromise;
}
