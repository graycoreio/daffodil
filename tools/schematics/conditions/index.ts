import {
  existsSync,
  readFileSync,
} from 'node:fs';
import {
  dirname,
  join,
  normalize,
  relative,
  resolve,
} from 'node:path';

import { daffVersioningComputeConditions } from '../versioning/compute-conditions.ts';
import { DaffVersioningProject } from '../versioning/project.type.ts';

/**
 * Options for {@link daffCommerceConditions}.
 */
export interface DaffCommerceConditionsOptions extends Partial<DaffVersioningProject> {
  /**
   * The project whose build target holds the `drivers` and `packages` options.
   * Either the project's root relative to the workspace root (e.g. `apps/shop`)
   * or, for `angular.json` workspaces, the project's name.
   * Defaults to the nearest project at or above `dir` whose build target sets `drivers`.
   */
  project?: string;
  /**
   * The name of the build target. Defaults to `build`.
   */
  target?: string;
}

interface TargetConfig {
  options?: Partial<DaffVersioningProject>;
}

const readJson = (path: string): any => existsSync(path) ? JSON.parse(readFileSync(path, 'utf-8')) : undefined;

/**
 * Finds the nearest directory at or above `dir` that contains an `angular.json` or `nx.json`.
 */
const findWorkspaceRoot = (dir: string): string | undefined => {
  for (let current = resolve(dir); ; current = dirname(current)) {
    if (existsSync(join(current, 'angular.json')) || existsSync(join(current, 'nx.json'))) {
      return current;
    }
    if (dirname(current) === current) {
      return undefined;
    }
  }
};

const hasDrivers = (options: Partial<DaffVersioningProject> | undefined): options is DaffVersioningProject =>
  !!options?.drivers;

/**
 * Reads the build target options of a project referenced by root or by `angular.json` name.
 */
const readProjectOptions = (workspaceRoot: string, project: string, target: string): Partial<DaffVersioningProject> | undefined => {
  const angularProjects: Record<string, { root?: string; architect?: Record<string, TargetConfig>; targets?: Record<string, TargetConfig> }> =
    readJson(join(workspaceRoot, 'angular.json'))?.projects ?? {};
  const angularProject = angularProjects[project]
    ?? Object.values(angularProjects).find((p) => normalize(p.root ?? '') === normalize(project));
  if (angularProject) {
    return (angularProject.architect ?? angularProject.targets)?.[target]?.options;
  }

  const nxProject: { targets?: Record<string, TargetConfig> } | undefined = readJson(join(workspaceRoot, project, 'project.json'));
  return nxProject?.targets?.[target]?.options;
};

/**
 * Finds the nearest project at or above `dir` whose build target sets `drivers`.
 */
const findProjectOptions = (workspaceRoot: string, dir: string, target: string): Partial<DaffVersioningProject> | undefined => {
  for (let current = resolve(dir); ; current = dirname(current)) {
    const projectRoot = relative(workspaceRoot, current);
    if (projectRoot.startsWith('..')) {
      return undefined;
    }
    const options = readProjectOptions(workspaceRoot, projectRoot, target);
    if (hasDrivers(options)) {
      return options;
    }
    if (current === workspaceRoot) {
      return undefined;
    }
  }
};

/**
 * Computes the driver auto versioning conditions for the project at or above `dir`,
 * the same way the `@daffodil/commerce` builders do.
 *
 * Use it in tool configurations that no Daffodil builder controls, for example
 * Jest's `testEnvironmentOptions.customExportConditions` or Vite's `resolve.conditions`:
 *
 * ```js
 * const { daffCommerceConditions } = require('@daffodil/commerce/conditions');
 *
 * module.exports = {
 *   testEnvironmentOptions: {
 *     customExportConditions: [...daffCommerceConditions(__dirname), 'browser'],
 *   },
 * };
 * ```
 *
 * The drivers are read from the `build` target of the nearest project above `dir` that sets `drivers`,
 * unless `options` names a project or sets `drivers` itself.
 *
 * @param dir The directory to start looking for the project from. Defaults to the current working directory.
 * @param options Which project and target to read, or the drivers to use.
 */
export const daffCommerceConditions = (dir: string = process.cwd(), options: DaffCommerceConditionsOptions = {}): Array<string> => {
  const workspaceRoot = findWorkspaceRoot(dir);
  if (!workspaceRoot) {
    throw new Error(`Could not find an angular.json or nx.json at or above ${dir}.`);
  }
  const target = options.target ?? 'build';
  const projectOptions = hasDrivers(options)
    ? options
    : options.project
      ? readProjectOptions(workspaceRoot, options.project, target)
      : findProjectOptions(workspaceRoot, dir, target);
  if (!hasDrivers(projectOptions)) {
    throw new Error(options.project
      ? `The ${target} target of ${options.project} does not set drivers.`
      : `Could not find a project at or above ${dir} whose ${target} target sets drivers. Pass the project or target option.`);
  }
  return daffVersioningComputeConditions(projectOptions, workspaceRoot);
};
