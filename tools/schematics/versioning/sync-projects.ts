import { workspaces } from '@angular-devkit/core';
import type { ProjectDefinition } from '@angular-devkit/core/src/workspace/definitions';
import type {
  ProjectConfiguration,
  TargetConfiguration,
} from '@nx/devkit';

import { daffVersioningAngularDefaultConditions } from './angular-conditions.ts';
import { DAFF_APPLICATION_BUILDER } from './build-target-context.ts';
import { daffVersioningIsDriverCondition } from './driver-condition.ts';
import { daffVersioningGetConditions } from './get-conditions.ts';
import type { DaffPackagePlatformVersions } from './packages.type.ts';
import type { DaffVersioningProject } from './project.type.ts';

export interface AngularWorkspace {
  name: string;
  angular: ProjectDefinition;
}

export interface NxProject {
  name: string;
  nx: ProjectConfiguration;
}

const sameConditions = (a: Array<string>, b: Array<string>) => a.length === b.length && a.every((c, i) => c === b[i]);

/**
 * Removes the driver conditions from a `conditions` option, and removes the option when only the default conditions are left.
 */
const removeDriverConditions = (options: Record<string, any>, defaults: Array<string>) => {
  if (!options.conditions) {
    return;
  }
  const conditions = options.conditions.filter((condition: string) => !daffVersioningIsDriverCondition(condition));
  if (sameConditions(conditions, defaults)) {
    delete options.conditions;
  } else {
    options.conditions = conditions;
  }
};

/**
 * Adds build conditions to the specified project's build target for the specified driver versions.
 *
 * A build target that uses `@daffodil/commerce:application` computes the driver conditions when it runs,
 * so they are not written. Driver conditions that an earlier sync wrote to it are removed instead.
 *
 * The build target's `conditions` option is replaced with the driver conditions followed by Angular's default conditions,
 * which Angular stops adding once `conditions` is set (see {@link daffVersioningAngularDefaultConditions}).
 * A configuration gets its own `conditions` when it already sets them, or when its `optimization` setting
 * selects different default conditions than the target's options (e.g. `development`).
 */
export const syncProjects = <T extends AngularWorkspace | NxProject = AngularWorkspace | NxProject>(daff: DaffVersioningProject, project: T, packages: DaffPackagePlatformVersions, buildTargetName = 'build'): T => {
  if (daff.drivers) {
    let target: workspaces.TargetDefinition | TargetConfiguration;
    if ('angular' in project) {
      const t = project.angular.targets.get(buildTargetName);
      if (!t) {
        throw new Error(`Build target '${buildTargetName}' not found in '${project.name}'`);
      }
      target = t;
    } else {
      // allow project names to omit the scope
      const t = project.nx?.targets?.[buildTargetName];
      if (!t) {
        throw new Error(`Nx build target '${buildTargetName}' not found for '${project.name}'. Ensure that the project.json exists and has the name field defined.`);
      }
      target = t;
    }
    target.options ??= {};
    const baseDefaults = daffVersioningAngularDefaultConditions(target.options.optimization);

    if (('builder' in target ? target.builder : target.executor) === DAFF_APPLICATION_BUILDER) {
      removeDriverConditions(target.options, baseDefaults);
      for (const configuration of Object.values(target.configurations ?? {})) {
        removeDriverConditions(configuration, daffVersioningAngularDefaultConditions(configuration.optimization ?? target.options.optimization));
      }
      return project;
    }

    const driverConditions = daffVersioningGetConditions(daff, packages);
    target.options.conditions = driverConditions.concat(baseDefaults);

    for (const configuration of Object.values(target.configurations ?? {})) {
      const defaults = daffVersioningAngularDefaultConditions(configuration.optimization ?? target.options.optimization);
      if (configuration.conditions || !sameConditions(defaults, baseDefaults)) {
        configuration.conditions = driverConditions.concat(defaults);
      }
    }
  }

  return project;
};
