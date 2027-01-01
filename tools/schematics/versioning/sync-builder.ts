#!/usr/bin/env node
import {
  type Builder,
  type BuilderContext,
  type BuilderOutput,
  createBuilder,
  targetFromTargetString,
} from '@angular-devkit/architect';
import { workspaces } from '@angular-devkit/core';
import { NodeJsSyncHost } from '@angular-devkit/core/node';
import type { ProjectConfiguration } from '@nx/devkit';
import { existsSync } from 'fs';
import {
  readFile,
  writeFile,
  glob,
} from 'fs/promises';
import {
  dirname,
  join,
  relative,
} from 'path';

import { DAFF_APPLICATION_BUILDER } from './build-target-context.ts';
import { collectPlatformVersions } from './collect-platform-versions.ts';
import { daffVersioningGetConditions } from './get-conditions.ts';
import {
  type DaffVersioningJsonEdit,
  daffVersioningParseJsonText,
  daffVersioningUpdateJsonText,
} from './json-text.ts';
import type { DaffPackagePlatformVersions } from './packages.type.ts';
import type { DaffVersioningProject } from './project.type.ts';
import { syncProjects } from './sync-projects.ts';
import {
  daffVersioningFindTsConfigs,
  daffVersioningSyncTsConfig,
} from './tsconfig-conditions.ts';

interface Options extends Partial<DaffVersioningProject> {
  /**
   * The build target to sync, in the format `project:target[:configuration]`.
   * Defaults to the `build` target of each application project.
   */
  buildTarget?: string;
}

/**
 * The parts of a build target, from `angular.json` or `project.json`, that the sync builder reads.
 */
interface BuildTarget {
  builder?: string;
  executor?: string;
  options?: Record<string, any>;
  configurations?: Record<string, Record<string, any> | undefined>;
}

/**
 * Returns the options of a build target, with those of the configuration applied.
 */
const buildTargetOptions = (target: BuildTarget | undefined, configuration?: string): Record<string, any> | undefined =>
  target && {
    ...target.options,
    ...configuration?.split(',').reduce((acc, c) => ({ ...acc, ...target.configurations?.[c.trim()] }), {}),
  };

/**
 * Returns the driver options to sync a project with.
 * These are the sync target's own `drivers` and `packages` when it sets at least one driver,
 * or else those of the project's build target when it uses `@daffodil/commerce:application`.
 */
export const daffVersioningResolveSyncOptions = (options: Options, buildTarget: BuildTarget | undefined, configuration?: string): DaffVersioningProject => {
  // Architect fills in an omitted `drivers` option with an undefined version for each platform.
  if (Object.values(options.drivers ?? {}).some((version) => version !== undefined)) {
    return { drivers: options.drivers, packages: options.packages };
  }
  const buildOptions = buildTargetOptions(buildTarget, configuration);
  if ((buildTarget?.builder ?? buildTarget?.executor) === DAFF_APPLICATION_BUILDER && buildOptions?.drivers) {
    return { drivers: buildOptions.drivers, packages: buildOptions.packages };
  }
  throw new Error(`Set drivers on the sync target, or use ${DAFF_APPLICATION_BUILDER} with drivers for the build target.`);
};

interface NxProjectFile {
  /**
   * The text of the `project.json` file.
   */
  text: string;
  project: ProjectConfiguration;
}

/**
 * Reads the `project.json` files of the workspace, which may contain comments and trailing commas as Nx allows them.
 * A file that cannot be parsed is skipped with a warning, so that it does not prevent the other projects from syncing.
 */
const nxProjects = async (context: BuilderContext) => {
  const ret: Record<string, NxProjectFile> = {};
  for await (const entry of glob(join(context.workspaceRoot, '**', 'project.json'), { exclude: (name) => name === 'node_modules' })) {
    try {
      const text = await readFile(entry, 'utf-8');
      ret[entry] = { text, project: daffVersioningParseJsonText(text) };
    } catch (error: any) {
      context.logger.warn(`Failed to read ${relative(context.workspaceRoot, entry)}, skipping. ${error.message}`);
    }
  }
  return {
    nx: ret,
  };
};

/**
 * Returns the `conditions` of a build target's options and of each of its configurations, keyed by their path in the project.
 */
const targetConditions = (project: ProjectConfiguration, targetName: string): Map<string, DaffVersioningJsonEdit> => {
  const target = project.targets?.[targetName];
  return new Map<string, DaffVersioningJsonEdit>([
    ['targets', targetName, 'options', 'conditions'],
    ...Object.keys(target?.configurations ?? {}).map((configuration) => ['targets', targetName, 'configurations', configuration, 'conditions']),
  ].map((path) => [
    JSON.stringify(path),
    { path, value: path.slice(2, -1).reduce((acc: any, key) => acc?.[key], target)?.conditions },
  ]));
};

/**
 * Returns the edits that turn the `conditions` of a build target from those of `before` into those of `after`.
 */
const conditionEdits = (before: Map<string, DaffVersioningJsonEdit>, after: Map<string, DaffVersioningJsonEdit>): Array<DaffVersioningJsonEdit> =>
  [...after.entries()]
    .filter(([key, edit]) => JSON.stringify(before.get(key)?.value) !== JSON.stringify(edit.value))
    .map(([_, edit]) => edit);

const ngJson = (path: string) => {
  const host = workspaces.createWorkspaceHost(new NodeJsSyncHost());
  return {
    read: async () => {
      try {
        const workspace = (await workspaces.readWorkspace(path, host)).workspace;
        return {
          angular: workspace,
        };
      } catch (error: any) {
        throw new Error('Failed to read angular.json', { cause: error });
      }
    },
    write: (wksp: workspaces.WorkspaceDefinition) => workspaces.writeWorkspace(wksp, host, path),
  };
};

/**
 * Writes the driver conditions to the project's tsconfig files as `customConditions`, see {@link daffVersioningFindTsConfigs}.
 */
const syncTsConfig = (context: BuilderContext, conditions: Array<string>, projectRoot: string, buildTsConfig: unknown) => {
  for (const path of daffVersioningFindTsConfigs(context.workspaceRoot, projectRoot, typeof buildTsConfig === 'string' ? buildTsConfig : undefined)) {
    if (daffVersioningSyncTsConfig(path, conditions) === 'unsupported') {
      context.logger.warn(`${relative(context.workspaceRoot, path)} does not use moduleResolution bundler, node16 or nodenext, so its customConditions were not updated.`);
    }
  }
};

/**
 * A builder that adds build conditions to the project for the specified driver versions,
 * and writes the driver conditions to the project's tsconfig as `customConditions`.
 *
 * It syncs the `buildTarget`, or else the `build` target of each application project.
 * Without `drivers`, it uses the `drivers` and `packages` of that target when it uses `@daffodil/commerce:application`,
 * see {@link daffVersioningResolveSyncOptions}.
 */
export const createSyncBuilder = (): Builder<any> => createBuilder(async (options: Options, context: BuilderContext): Promise<Extract<BuilderOutput, {success: boolean}>> => {
  let workspaceOrProject: ReturnType<typeof ngJson | typeof nxProjects> | undefined;
  const buildTarget = options.buildTarget
    ? targetFromTargetString(options.buildTarget, context.target?.project, 'build')
    : { project: context.target?.project, target: 'build', configuration: undefined };
  const collected = new Map<string, Promise<DaffPackagePlatformVersions>>();
  const collectPackages = (packages: Array<string> = []) => {
    const key = JSON.stringify(packages);
    if (!collected.has(key)) {
      collected.set(key, collectPlatformVersions([`${context.workspaceRoot}/node_modules/@daffodil/**`, ...packages.map((p) => `${context.workspaceRoot}/${p}`)]));
    }
    return collected.get(key)!;
  };

  if (existsSync(join(context.workspaceRoot, 'angular.json'))) {
    workspaceOrProject = ngJson(join(context.workspaceRoot, 'angular.json'));
  } else if (existsSync(join(context.workspaceRoot, 'nx.json'))) {
    workspaceOrProject = nxProjects(context);
  }

  if (!workspaceOrProject) {
    return {
      error: `Could not find angular.json or nx.json in the following directory: ${context.workspaceRoot}, bailing out.`,
      success: false,
    };
  }

  if ('read' in workspaceOrProject) {
    const {
      angular,
    } = await workspaceOrProject.read();
    for (const [projectName, project] of [...angular.projects.entries()].filter(([pName, p]) => (!buildTarget.project || buildTarget.project === pName) && p.extensions.projectType === 'application')) {
      try {
        const target = project.targets.get(buildTarget.target);
        const daff = daffVersioningResolveSyncOptions(options, target, buildTarget.configuration);
        const packages = await collectPackages(daff.packages);
        angular.projects.set(
          projectName,
          syncProjects(
            daff,
            {
              angular: project,
              name: projectName,
            },
            packages,
            buildTarget.target,
          ).angular,
        );
        syncTsConfig(context, daffVersioningGetConditions(daff, packages), project.root, buildTargetOptions(target, buildTarget.configuration)?.tsConfig);
      } catch (error: any) {
        context.logger.warn(`Failed to update project config for ${projectName}, skipping. ${error.message}`);
      }
    }
    await workspaceOrProject.write(angular);
  } else {
    const {
      nx,
    } = await workspaceOrProject;
    for (const [path, { text, project }] of Object.entries(nx).filter(([_, { project: p }]) => (!buildTarget.project || (p.name && buildTarget.project === p.name)) && p.projectType === 'application')) {
      try {
        const target = project.targets?.[buildTarget.target];
        const daff = daffVersioningResolveSyncOptions(options, target, buildTarget.configuration);
        const packages = await collectPackages(daff.packages);
        const before = targetConditions(project, buildTarget.target);
        syncProjects(
          daff,
          {
            nx: project,
            name: project.name || path,
          },
          packages,
          buildTarget.target,
        );
        const edits = conditionEdits(before, targetConditions(project, buildTarget.target));
        if (edits.length) {
          await writeFile(path, daffVersioningUpdateJsonText(text, edits));
        }
        syncTsConfig(context, daffVersioningGetConditions(daff, packages), relative(context.workspaceRoot, dirname(path)), buildTargetOptions(target, buildTarget.configuration)?.tsConfig);
      } catch (error: any) {
        context.logger.warn(`Failed to update project config for ${project.name}, skipping. ${error.message}`);
      }
    }
  }

  return {
    success: true,
  };
});

const builder = createSyncBuilder();

export default builder;
