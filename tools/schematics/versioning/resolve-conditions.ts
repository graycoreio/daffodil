import type { BuilderContext } from '@angular-devkit/architect';

import { daffVersioningAngularDefaultConditions } from './angular-conditions.ts';
import { daffVersioningComputeConditions } from './compute-conditions.ts';
import { daffVersioningIsDriverCondition } from './driver-condition.ts';
import type { DaffVersioningProject } from './project.type.ts';

/**
 * Collects the available auto versioned drivers and computes the build conditions
 * that satisfy the requested driver versions.
 *
 * First party daffodil packages are always searched; `options.packages` adds third party drivers.
 */
export const daffVersioningResolveConditions = async (options: DaffVersioningProject, context: BuilderContext): Promise<Array<string>> =>
  daffVersioningComputeConditions(options, context.workspaceRoot);

/**
 * Converts options for a daffodil versioning builder into options for the wrapped angular builder.
 * Removes the daffodil specific options and merges the computed conditions with any existing ones.
 *
 * When the options do not set `conditions`, Angular's default conditions are added, see {@link daffVersioningAngularDefaultConditions}.
 * Driver conditions already in the options, e.g. written by an earlier `sync`, are dropped so that an outdated driver version
 * cannot be selected alongside the computed one.
 */
export const daffVersioningApplyConditions = <T extends { conditions?: Array<string>; optimization?: unknown }>(
  options: T & Partial<DaffVersioningProject>,
  conditions: Array<string>,
): T => {
  const { drivers, packages, ...rest } = options;
  return {
    ...rest,
    conditions: conditions.concat(
      options.conditions?.filter((condition) => !daffVersioningIsDriverCondition(condition))
        ?? daffVersioningAngularDefaultConditions(options.optimization),
    ),
  } as T;
};
