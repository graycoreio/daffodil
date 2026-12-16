import type { BuilderContext } from '@angular-devkit/architect';
import * as path from 'node:path';

import {
  daffDocsLoadConfig,
  type DaffDocsConfig,
} from '@daffodil/docs-compiler';

/**
 * A config that {@link daffDocsBuilderLoadConfig} loaded, with its folders made absolute.
 */
export interface DaffDocsBuilderConfig {
  /**
   * The config to pass to the compiler. Its `outDir` is absolute.
   */
  config: DaffDocsConfig;
  /**
   * The absolute path of the root that the sources are read from.
   */
  root: string;
}

/**
 * Where a builder loads its docs config from.
 */
export interface DaffDocsBuilderConfigLocation {
  /**
   * The config file, relative to `cwd`. If it is left out, the config file is looked for in `cwd`.
   */
  file: string | undefined;
  /**
   * The absolute folder that `file` is relative to.
   */
  cwd: string;
  /**
   * The absolute path of the workspace root.
   */
  workspaceRoot: string;
}

/**
 * Returns where a builder loads its docs config from.
 *
 * @param file the config file, relative to the workspace root.
 * If it is left out, the config file is looked for in the root of the project that the builder runs for.
 * @param context the context of the builder.
 */
export const daffDocsBuilderConfigLocation = async (file: string | undefined, context: BuilderContext): Promise<DaffDocsBuilderConfigLocation> => {
  const projectRoot = !file && context.target
    ? String((await context.getProjectMetadata(context.target.project))['root'] ?? '')
    : '';
  return { file, cwd: path.resolve(context.workspaceRoot, projectRoot), workspaceRoot: context.workspaceRoot };
};

/**
 * Loads the docs config at a location.
 *
 * @param location where the config file is.
 * @param outDir the folder to write the docs to instead of the `outDir` of the config, relative to the workspace root.
 */
export const daffDocsBuilderLoadConfigAt = async (location: DaffDocsBuilderConfigLocation, outDir: string | undefined): Promise<DaffDocsBuilderConfig> => {
  const loaded = await daffDocsLoadConfig(location.file, location.cwd);
  const root = path.resolve(location.workspaceRoot, loaded.root ?? '.');
  return {
    root,
    config: {
      ...loaded,
      root,
      outDir: outDir ? path.resolve(location.workspaceRoot, outDir) : path.resolve(root, loaded.outDir),
    },
  };
};

/**
 * Loads the docs config for a builder.
 *
 * @param file the config file, relative to the workspace root.
 * If it is left out, the config file is looked for in the root of the project that the builder runs for.
 * @param outDir the folder to write the docs to instead of the `outDir` of the config, relative to the workspace root.
 * @param context the context of the builder.
 */
export const daffDocsBuilderLoadConfig = async (
  file: string | undefined,
  outDir: string | undefined,
  context: BuilderContext,
): Promise<DaffDocsBuilderConfig> =>
  daffDocsBuilderLoadConfigAt(await daffDocsBuilderConfigLocation(file, context), outDir);

/**
 * Returns the message of an error, or the error as a string.
 */
export const daffDocsErrorMessage = (error: unknown): string => error instanceof Error ? error.message : String(error);
