import { globSync } from 'tinyglobby';

import {
  type ApiPipelineConfig,
  type ComponentLibrary,
  createComponentPageLookup,
} from './config';
import { ApiLinkState } from './links';
import type { ApiOutputFile } from './output';
import { createPackageJsonReader } from './paths';
import { createApiPipeline } from './pipeline';
import type { DaffEmbeddedApiDoc } from '../../../contract';
import { daffDocsLogGlob } from '../../../inputs/inputs';
import {
  type ApiSourceTimes,
  haveSourcesChanged,
  sourceTimes,
} from '../source-times';
import { createTsProgram } from '../ts/program';
import type {
  TS,
  TsModule,
} from '../ts/typescript';

/**
 * The folders that no entry point is listed from.
 */
const ENTRY_POINT_IGNORE = ['**/node_modules/**'];

/**
 * Lists the entry points of a pipeline. Each glob's matches are sorted like Dgeni sorted them,
 * and a file that matches more than one glob is listed each time.
 * Files in `node_modules` and the files that `exclude` matches are never listed.
 */
export const listEntryPoints = (config: ApiPipelineConfig): Array<string> => {
  const ignore = [...ENTRY_POINT_IGNORE, ...config.exclude ?? []];
  return config.include.flatMap((pattern) => {
    const matches = globSync(pattern, { cwd: config.basePath, onlyFiles: true, ignore });
    daffDocsLogGlob({ cwd: config.basePath, patterns: [pattern], ignore, directories: false }, matches);
    return matches.sort((a, b) => a.localeCompare(b, 'en'));
  });
};

/**
 * The compiler options of a pipeline's program.
 * The `@daffodil/*` imports map to the sources in `libs`.
 * Newer versions of TypeScript get the defaults of the version that Dgeni used, where those changed.
 */
export const apiCompilerOptions = (ts: TsModule, config: ApiPipelineConfig): TS.CompilerOptions => ({
  allowNonTsExtensions: true,
  newLine: ts.NewLineKind.LineFeed,
  paths: { [`${config.scope}/*`]: [`${config.libsPath}/*/src`]},
  baseUrl: '.',
  ...Number(ts.versionMajorMinor.split('.')[0]) >= 5
    ? {
      target: ts.ScriptTarget.ES5,
      module: ts.ModuleKind.CommonJS,
      moduleResolution: ts.ModuleResolutionKind.Node10,
      strict: false,
      types: [],
      ignoreDeprecations: '6.0',
    }
    : {},
});

/**
 * What a group of pipelines generated. The next run uses it again if nothing that it depends on changed.
 */
export interface ApiPipelineGroupResult {
  /**
   * The entry points of the pipelines and the symbols that the groups before this one collected.
   */
  key: string;
  files: Array<ApiOutputFile>;
  /**
   * The symbols that are known after the group, and the packages, routes and unresolved links of the group itself.
   */
  links: ApiLinkState;
  /**
   * The program of each pipeline, by name, to reuse in the next run.
   */
  programs: ReadonlyMap<string, TS.Program>;
  /**
   * The modification times of the sources and of the files that the docs depend on besides them:
   * the `package.json` files that package descriptions were looked up in,
   * and the READMEs that the component pages of packages were looked up by, whether they exist or not.
   */
  times: ApiSourceTimes;
}

export interface ApiDocsResult {
  groups: Array<ApiPipelineGroupResult>;
  /**
   * What all of the groups collected.
   */
  links: ApiLinkState;
  /**
   * The docs that component pages embed, by the key of their component, such as `/docs/design:button`,
   * in the order the package exports them.
   */
  embedded: Map<string, Array<DaffEmbeddedApiDoc>>;
}

/**
 * Runs a group of pipelines side by side, step by step and in order,
 * so the symbols of all of them are collected before their docs are rendered.
 *
 * @param before what the groups before this one collected.
 * @param last the result of the group in the last run, or `undefined` if there is none.
 */
const runGroup = (
  ts: TsModule,
  configs: ReadonlyArray<ApiPipelineConfig>,
  libraries: ReadonlyArray<ComponentLibrary>,
  projectRoot: string,
  before: ApiLinkState,
  last: ApiPipelineGroupResult | undefined,
): ApiPipelineGroupResult => {
  const startedAt = Date.now();
  const entryPoints = configs.map(listEntryPoints);
  const key = JSON.stringify([entryPoints, before.symbolsKey()]);
  if (last?.key === key && !haveSourcesChanged(last.times)) {
    return last;
  }

  const links = new ApiLinkState(before);
  const readPackageJson = createPackageJsonReader();
  const componentPage = createComponentPageLookup(libraries);
  const programs = new Map<string, TS.Program>();

  const pipelines = configs.map((config, i) => {
    const program = createTsProgram(ts, {
      fileNames: entryPoints[i],
      basePath: config.basePath,
      compilerOptions: apiCompilerOptions(ts, config),
      oldProgram: last?.programs.get(config.name),
    });
    programs.set(config.name, program);
    return createApiPipeline({
      config,
      program,
      host: { ts, checker: program.getTypeChecker() },
      fileNames: entryPoints[i],
      links,
      readPackageJson,
      componentPage,
      projectRoot,
    });
  });
  pipelines.forEach((pipeline) => pipeline.read());
  pipelines.forEach((pipeline) => pipeline.collect());
  const files = pipelines.flatMap((pipeline) => pipeline.finish());

  return {
    key,
    files,
    links,
    programs,
    times: sourceTimes(projectRoot, programs.values(), [...readPackageJson.files(), ...componentPage.files()], startedAt),
  };
};

/**
 * Runs the API pipelines like Dgeni ran them.
 *
 * The pipelines whose docs are pages run first, each on its own, so their docs only link to the symbols collected so far.
 * The others run after them as one group, so their docs link to the symbols of each other.
 * Dgeni ran the pipeline of the packages before the ones of design and storefront this way.
 * This order is a convention of the API docs that a config can't change.
 *
 * The docs of a group depend on its sources and on the symbols that the groups before it collected.
 * A group whose sources and symbols are the ones of the last run is not run again.
 *
 * @param libraries the component libraries whose pages show the docs of the pipelines that are not pages.
 * @param projectRoot the absolute path that source paths are made relative to.
 * @param last the groups of the last run with the same configs.
 */
export const runApiPipelines = (
  ts: TsModule,
  configs: ReadonlyArray<ApiPipelineConfig>,
  libraries: ReadonlyArray<ComponentLibrary>,
  projectRoot: string,
  last: ReadonlyArray<ApiPipelineGroupResult> = [],
): ApiDocsResult => {
  const links = new ApiLinkState();
  const groups = [
    ...configs.filter((config) => config.pages).map((config) => [config]),
    configs.filter((config) => !config.pages),
  ].map((group, i) => {
    const result = runGroup(ts, group, libraries, projectRoot, links, last.at(i));
    links.add(result.links);
    return result;
  });

  const embedded = new Map(Array.from(links.packages)
    .map(([key, docs]): [string, Array<DaffEmbeddedApiDoc>] => [key, docs.flatMap((doc) => doc.embedded ? [<DaffEmbeddedApiDoc>doc.embedded] : [])])
    .filter(([, docs]) => docs.length));

  return { groups, links, embedded };
};
