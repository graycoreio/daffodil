import {
  graphql,
  type ExecutionResult,
} from 'graphql';

import {
  createRequestApplication,
  type DaffodilRequestOptions,
} from './injector.mts';
import {
  rootValue,
  schema,
} from './schema.mts';

export interface DaffodilGraphqlRequest extends DaffodilRequestOptions {
  query: string;
  variables?: Record<string, unknown>;
}

/**
 * Runs one GraphQL request against the drivers.
 */
export const execute = async ({ query, variables, ...options }: DaffodilGraphqlRequest): Promise<ExecutionResult> => {
  const app = await createRequestApplication(options);
  try {
    return await graphql({
      schema,
      rootValue,
      source: query,
      variableValues: variables,
      contextValue: { injector: app.injector },
    });
  } finally {
    app.destroy();
  }
};
