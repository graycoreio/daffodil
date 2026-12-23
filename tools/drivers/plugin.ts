import {
  existsSync,
  readdirSync,
} from 'node:fs';
import { join } from 'node:path';

const PROJECT = '@daffodil/tools-drivers';
const VERSION = /^\d+(\.\d+)*$/;

/**
 * Says whether a directory has the drivers of a platform that are versioned automatically:
 * an `auto` entry point next to at least one entry point that is named for a version.
 */
const hasAutoDrivers = (directory: string): boolean => {
  const entries = readdirSync(directory, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  return entries.includes('auto') && entries.some((entry) => VERSION.test(entry));
};

/**
 * Lists the directories of a directory, or nothing when it does not exist.
 */
const directoriesIn = (directory: string): Array<string> => existsSync(directory)
  ? readdirSync(directory, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => join(directory, entry.name))
  : [];

/**
 * Says whether a project has drivers that are versioned automatically,
 * in `<project>/driver/<platform>` or in `<project>/<platform>`.
 */
export const hasAutoVersionedDrivers = (projectRoot: string): boolean =>
  [...directoriesIn(join(projectRoot, 'driver')), ...directoriesIn(projectRoot)].some(hasAutoDrivers);

export const name = 'daffodil-tools-drivers';

/**
 * Makes `@daffodil/tools-drivers` depend on every project that has drivers that are versioned automatically.
 * Its `verify` target then builds them first with `"dependsOn": ["^build"]`.
 */
export const createDependencies = (
  _options: unknown,
  context: { workspaceRoot: string; projects: Record<string, { root: string }> },
): Array<{ source: string; target: string; type: 'implicit' }> => PROJECT in context.projects
  ? Object.entries(context.projects)
    .filter(([project, { root }]) => project !== PROJECT && hasAutoVersionedDrivers(join(context.workspaceRoot, root)))
    .map(([project]) => ({ source: PROJECT, target: project, type: 'implicit' }))
  : [];
