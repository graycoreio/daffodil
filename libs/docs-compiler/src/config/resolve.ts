import * as fs from 'node:fs';
import { createRequire } from 'node:module';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';

import type {
  DaffDocsBuilder,
  DaffDocsBuilderContext,
  DaffDocsBuilderNav,
  DaffDocsBuilderResult,
} from './builder';
import type { DaffDocsSiteConfig } from './site';
import type { DaffDocsSourceConfig } from './source';
import { daffDocsWithTypeScript } from './typescript';
import type {
  DaffDocsConfig,
  DaffDocsPlugin,
} from '../model/public_api';
import type {
  DaffDocsOpenGraphOptions,
  DaffOgImageTemplate,
} from '../og/type';
import { daffDocsIndexPaths } from '../plugins/index-paths';
import { daffDocsLinkBases } from '../plugins/link-bases';
import {
  daffDocsNavIndex,
  type DaffDocsNavIndexOptions,
} from '../plugins/nav-index';
import { daffDocsRoutes } from '../plugins/routes';
import { daffDocsSearchIndex } from '../plugins/search-index';
import {
  searchIndexEntry,
  searchIndexPath,
} from '../shared/serialize';

/**
 * The built-in builders, by the name a config uses for them.
 * They are imported from the compiler itself, so they work from the sources, from a build and when installed.
 */
const BUILT_IN_BUILDERS: Record<string, () => Promise<{ default: DaffDocsBuilder<any> }>> = {
  '@daffodil/docs-compiler/markdown': () => import('../builders/markdown/index'),
  '@daffodil/docs-compiler/packages': () => import('../builders/packages/index'),
  '@daffodil/docs-compiler/typescript-api': () => import('../builders/typescript-api/index'),
  '@daffodil/docs-compiler/angular-api': () => import('../builders/angular-api/index'),
  '@daffodil/docs-compiler/daffodil-api': () => import('../builders/daffodil-api/index'),
  '@daffodil/docs-compiler/angular-components': () => import('../builders/angular-components/index'),
};

/**
 * The default file that the routes of every page are written to, relative to the `outDir` of the config.
 * It lists the URL path of every page, one per line. The `routesFile` option of a config changes it.
 */
export const DAFF_DOCS_ROUTES_FILE = 'docs/renderableRoutes.txt';

const isBuilder = (value: unknown): value is DaffDocsBuilder<any> =>
  !!value && typeof (<DaffDocsBuilder>value).setup === 'function';

/**
 * Finds the root of a workspace: the nearest folder, starting at `from`, that has an `nx.json` or a `.git`.
 * Returns `from` if there is none.
 */
export const daffDocsFindRoot = (from: string): string => {
  for (let folder = path.resolve(from); ; folder = path.dirname(folder)) {
    if (fs.existsSync(path.join(folder, 'nx.json')) || fs.existsSync(path.join(folder, '.git'))) {
      return folder;
    }
    if (path.dirname(folder) === folder) {
      return path.resolve(from);
    }
  }
};

/**
 * Returns the default export of a module.
 */
const defaultExport = (module: any): unknown =>
  // a CommonJS module that sets `exports.default` is wrapped in another `default`
  module.default?.default ?? module.default;

/**
 * Imports the default export of a module that a config names: a path that starts with `.`,
 * relative to the config file, or a module, resolved from the folder of the config file.
 * The module can be TypeScript.
 */
const importDefault = async (name: string, configFile: string): Promise<unknown> =>
  daffDocsWithTypeScript(configFile, async () =>
    defaultExport(await import(pathToFileURL(createRequire(configFile).resolve(name)).href)));

/**
 * Loads the card template that the `openGraph` options name, if they name one.
 *
 * @param configFile the absolute path of the config file, which relative names and modules are resolved from.
 */
export const daffDocsResolveOpenGraph = async (options: DaffDocsOpenGraphOptions, configFile: string): Promise<DaffDocsOpenGraphOptions> => {
  if (typeof options.card !== 'string') {
    return options;
  }
  const card = await importDefault(options.card, configFile);
  if (typeof card !== 'function') {
    throw new Error(`The card ${options.card} has no default export that is a function`);
  }
  return { ...options, card: <DaffOgImageTemplate>card };
};

/**
 * Loads the builder that a source names.
 *
 * @param configFile the absolute path of the config file, which relative names and modules are resolved from.
 */
export const daffDocsResolveBuilder = async (builder: string | DaffDocsBuilder<any>, configFile: string): Promise<DaffDocsBuilder<any>> => {
  if (typeof builder !== 'string') {
    return builder;
  }
  const builtIn = BUILT_IN_BUILDERS[builder];
  const resolved = builtIn
    ? defaultExport(await builtIn())
    : await importDefault(builder, configFile);
  if (!isBuilder(resolved)) {
    throw new Error(`The builder ${builder} has no default export with a setup function`);
  }
  return resolved;
};

/**
 * Merges what the sources of a tree add to its navigation index into one index.
 * It lists the roots of all of them first, then their records, each mapped by the `item` of its own source.
 */
const mergeNavs = (navs: ReadonlyArray<DaffDocsBuilderNav>, output: string): DaffDocsNavIndexOptions => {
  if (navs.length === 1) {
    return { collections: navs[0].collections, output, item: navs[0].item, roots: navs[0].roots };
  }
  return {
    collections: navs.flatMap((nav) => nav.collections),
    output,
    item: (record) => {
      const nav = navs.find((candidate) => candidate.collections.includes(record.collection));
      return nav?.item ? nav.item(record) : { id: record.id, title: record.title, path: record.path };
    },
    roots: navs.flatMap((nav) => nav.roots ?? []),
  };
};

/**
 * The folder in the output that a tree or output is written to, its path without the leading slash.
 */
const pathFolder = (urlPath: string): string => urlPath.replace(/^\/+/, '');

/**
 * Resolves a config made of trees like {@link daffDocsResolveConfig}, and also returns the builder of each source.
 */
export const daffDocsResolveConfigWithBuilders = async (
  config: DaffDocsSiteConfig,
  configFile: string,
): Promise<{ config: DaffDocsConfig; builders: Array<DaffDocsBuilder<any>> }> => {
  const configFolder = path.dirname(configFile);
  const root = config.root ? path.resolve(configFolder, config.root) : daffDocsFindRoot(configFolder);
  const shared = new Map<string, unknown>();
  const sharedValue = <T>(key: string, create: () => T): T => {
    if (!shared.has(key)) {
      shared.set(key, create());
    }
    return <T>shared.get(key);
  };

  const outputs = config.outputs ?? [];
  const paths = new Set<string>();
  for (const urlPath of [...config.trees.map((tree) => tree.path), ...outputs.map((output) => output.path)]) {
    if (paths.has(pathFolder(urlPath))) {
      throw new Error(`Two trees or outputs have the path ${urlPath}. Put the sources of a tree in its sources.`);
    }
    paths.add(pathFolder(urlPath));
  }

  const builders: Array<DaffDocsBuilder<any>> = [];
  const setup = async (
    { builder: name, ...source }: DaffDocsSourceConfig,
    urlPath: string,
    title: string | undefined,
    index: number,
  ): Promise<DaffDocsBuilderResult> => {
    const builder = await daffDocsResolveBuilder(name, configFile);
    builders.push(builder);
    const context: DaffDocsBuilderContext = {
      root,
      outputFolder: pathFolder(urlPath),
      name: index ? `${urlPath}#${index + 1}` : urlPath,
      shared: sharedValue,
    };
    return builder.setup({ ...source, path: urlPath, ...title ? { title } : {}}, context);
  };

  const results: Array<DaffDocsBuilderResult> = [];
  const navIndexes: Array<DaffDocsPlugin> = [];
  for (const tree of config.trees) {
    const treeResults: Array<DaffDocsBuilderResult> = [];
    for (const [index, source] of tree.sources.entries()) {
      treeResults.push(await setup(source, tree.path, tree.title, index));
    }
    results.push(...treeResults);
    const navs = treeResults.map((result) => result.nav).filter((nav) => nav !== undefined);
    if (tree.pages?.length && !navs.length) {
      throw new Error(`The pages of the tree ${tree.path} have no navigation index to be listed in: none of its sources has one`);
    }
    if (navs.length) {
      const folder = pathFolder(tree.path);
      navIndexes.push(daffDocsNavIndex(mergeNavs(tree.pages?.length ? [...navs, { collections: [], roots: tree.pages }] : navs, `${folder}/index.json`)));
    }
  }
  for (const output of outputs) {
    const { path: urlPath, ...source } = output;
    const result = await setup(<DaffDocsSourceConfig>source, urlPath, undefined, 0);
    if (result.nav) {
      throw new Error(`The output ${urlPath} has a navigation index. Put its source in a tree.`);
    }
    results.push(result);
  }

  const plugins = Array.from(new Set(results.flatMap((result) => result.plugins ?? [])));
  const routesFile = config.routesFile ?? DAFF_DOCS_ROUTES_FILE;

  const resolved: DaffDocsConfig = {
    root,
    outDir: config.outDir,
    routesFile,
    deadLinks: config.deadLinks ?? 'warn',
    ...(config.openGraph ? { openGraph: await daffDocsResolveOpenGraph(config.openGraph, configFile) } : {}),
    collections: results.flatMap((result) => result.collections ?? []),
    plugins: [
      ...plugins,
      ...navIndexes,
      daffDocsSearchIndex({ output: searchIndexPath, index: searchIndexEntry }),
      daffDocsRoutes({
        output: routesFile,
        extra: () => results.flatMap((result) => result.routes?.() ?? []),
      }),
      daffDocsIndexPaths([
        ...config.trees.map((tree) => tree.path),
        ...outputs.map((output) => output.path),
        ...results.flatMap((result) => result.nav?.roots ?? []).map((item) => item.path).filter((item) => item !== undefined),
        ...config.trees.flatMap((tree) => tree.pages ?? []).map((page) => page.path),
      ]),
      ...config.linkBases?.length ? [daffDocsLinkBases(config.linkBases)] : [],
    ],
  };
  return { config: resolved, builders };
};

/**
 * Turns a config made of trees into the config that the compiler runs.
 *
 * The builder of each source adds its collections and plugins, in the order of the trees and their sources, then of the outputs.
 * A plugin that more than one source adds is added once.
 * The compiler then adds what spans the sources: a navigation index for each tree that has one,
 * which lists the items of all of its sources and its `pages`,
 * the search index in `docs/search-index`, and the routes file, `routesFile` or {@link DAFF_DOCS_ROUTES_FILE}.
 * Links to the path of a tree or output, or of a folder that a source lists in its tree's navigation, like a group of an
 * `angular-components` source, resolve, since the site serves an index there. So do links to the `pages` of a tree.
 *
 * @param configFile the absolute path of the config file, which builders and the default root are resolved from.
 */
export const daffDocsResolveConfig = async (config: DaffDocsSiteConfig, configFile: string): Promise<DaffDocsConfig> =>
  (await daffDocsResolveConfigWithBuilders(config, configFile)).config;
