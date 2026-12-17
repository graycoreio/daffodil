import * as fs from 'node:fs';
import { createRequire } from 'node:module';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';

import type {
  DaffDocsBuilder,
  DaffDocsBuilderContext,
  DaffDocsBuilderNav,
  DaffDocsBuilderResult,
  DaffDocsSiteConfig,
} from './section';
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
 * The default file that the routes of every section are written to, relative to the `outDir` of the config.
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
 * Loads the builder that a section names.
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
 * Merges the navigation indexes of the sections that share a path into one.
 * It lists the roots of all of them first, then their records, each mapped by the `item` of its own section.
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
 * Resolves a config made of sections like {@link daffDocsResolveConfig}, and also returns the builder of each section.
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

  const results: Array<DaffDocsBuilderResult> = [];
  const outputFolders: Array<string> = [];
  const builders: Array<DaffDocsBuilder<any>> = [];
  for (const section of config.sections) {
    const builder = await daffDocsResolveBuilder(section.builder, configFile);
    builders.push(builder);
    const outputFolder = section.path.replace(/^\/+/, '');
    const earlier = outputFolders.filter((folder) => folder === outputFolder).length;
    const name = earlier ? `${section.path}#${earlier + 1}` : section.path;
    const context: DaffDocsBuilderContext = { root, outputFolder, name, shared: sharedValue };
    results.push(builder.setup(section, context));
    outputFolders.push(outputFolder);
  }

  const appPages = Object.entries(config.appPages ?? {}).map(([sectionPath, pages]) => {
    const folder = sectionPath.replace(/^\/+/, '');
    if (!results.some((result, i) => outputFolders[i] === folder && result.nav)) {
      throw new Error(`The app pages of ${sectionPath} have no navigation index to be listed in: no section at that path has one`);
    }
    return { folder, pages };
  });

  const plugins = Array.from(new Set(results.flatMap((result) => result.plugins ?? [])));
  const navIndexes: Array<DaffDocsPlugin> = Array.from(new Set(outputFolders)).flatMap((folder) => {
    const navs = results
      .filter((result, i) => outputFolders[i] === folder && result.nav)
      .map((result) => <DaffDocsBuilderNav>result.nav);
    const roots = appPages.filter((entry) => entry.folder === folder).flatMap((entry) => entry.pages);
    return navs.length
      ? [daffDocsNavIndex(mergeNavs(roots.length ? [...navs, { collections: [], roots }] : navs, `${folder}/index.json`))]
      : [];
  });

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
        ...config.sections.map((section) => section.path),
        ...results.flatMap((result) => result.nav?.roots ?? []).map((item) => item.path).filter((item) => item !== undefined),
        ...appPages.flatMap((entry) => entry.pages).map((page) => page.path),
      ]),
      ...config.linkBases?.length ? [daffDocsLinkBases(config.linkBases)] : [],
    ],
  };
  return { config: resolved, builders };
};

/**
 * Turns a config made of sections into the config that the compiler runs.
 *
 * Each section's builder adds its collections and plugins, in the order of the sections.
 * A plugin that more than one section adds is added once.
 * The compiler then adds what spans the sections: a navigation index for each section path that has one,
 * the search index in `docs/search-index`, and the routes file, `routesFile` or {@link DAFF_DOCS_ROUTES_FILE}.
 * Links to the path of a section, or of a folder that a section lists in its navigation, like a group of an
 * `angular-components` section, resolve, since the site serves an index there. So do links to the `appPages` of the config,
 * which are listed in the navigation index of the section whose path is their key.
 *
 * @param configFile the absolute path of the config file, which builders and the default root are resolved from.
 */
export const daffDocsResolveConfig = async (config: DaffDocsSiteConfig, configFile: string): Promise<DaffDocsConfig> =>
  (await daffDocsResolveConfigWithBuilders(config, configFile)).config;
