import * as fs from 'node:fs';
import { createRequire } from 'node:module';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as typescript from 'typescript';

import type { DaffDocsBuilder } from '../config/builder';
import { daffDocsResolveConfigWithBuilders } from '../config/resolve';
import type { DaffDocsSiteConfig } from '../config/site';
import {
  daffDocsFindTsconfig,
  type DaffDocsModuleLog,
  daffDocsWithTypeScript,
} from '../config/typescript';
import {
  daffDocsCreateInputLog,
  daffDocsHash,
  daffDocsInputExists,
  type DaffDocsInputLog,
  type DaffDocsInputState,
  daffDocsLogFile,
  daffDocsLogInputs,
  daffDocsReadInput,
} from '../inputs/inputs';
import { daffDocsSetConfigSource } from '../inputs/source';
import type { DaffDocsConfig } from '../model/public_api';

/**
 * The config files that are looked for when none is given, in order.
 */
export const DAFF_DOCS_CONFIG_FILES = ['docs.config.ts', 'docs.config.mts', 'docs.config.mjs', 'docs.config.js', 'docs.config.json'];

/**
 * The lockfiles of the package managers, which stand in for the files in `node_modules` in the inputs of a build.
 */
const LOCKFILES = ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lock', 'bun.lockb'];

/**
 * Returns the default export of a config file, or the contents of a JSON file.
 */
const importConfig = async (file: string): Promise<any> => {
  if (path.extname(file) === '.json') {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  }
  const module = await import(pathToFileURL(file).href);
  // a CommonJS module that sets `exports.default` is wrapped in another `default`
  return module.default?.default ?? module.default;
};

/**
 * The state of each module that a config file loaded, by config file.
 * A module is only loaded once in a process, so the state of its file when it loaded is the state of the code that runs.
 */
const loadedModules = new Map<string, Map<string, DaffDocsInputState>>();

const isDependency = (file: string): boolean => file.split(path.sep).includes('node_modules');

/**
 * Logs the files of the modules that loading a config loaded, besides those in `node_modules`, which the lockfile stands for.
 */
const logModules = (configFile: string, files: Iterable<string>): void => {
  const known = loadedModules.get(configFile) ?? new Map<string, DaffDocsInputState>();
  loadedModules.set(configFile, known);
  for (const file of files) {
    if (!isDependency(file) && !known.has(file)) {
      try {
        known.set(file, daffDocsHash(fs.readFileSync(file, 'utf8')));
      } catch {
        known.set(file, null);
      }
    }
  }
  known.forEach((state, file) => daffDocsLogFile(file, state));
};

/**
 * Resolves what a tsconfig `extends`, or returns `undefined` if it can't be found.
 */
const resolveExtends = (name: string, from: string): string | undefined => {
  const folder = path.dirname(from);
  if (name.startsWith('.') || path.isAbsolute(name)) {
    const file = path.resolve(folder, name);
    return [file, `${file}.json`].find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
  }
  const require = createRequire(from);
  for (const candidate of [name, `${name}.json`, `${name}/tsconfig.json`]) {
    try {
      return require.resolve(candidate);
    } catch {
      // try the next candidate
    }
  }
  return undefined;
};

/**
 * Logs the tsconfig that the config file is loaded with, and the tsconfig files that it extends, and adds them to `files`.
 * Returns why they can't all be logged, or `undefined` if they can.
 */
const logTsconfig = (configFile: string, files: Set<string>): string | undefined => {
  const pending = [daffDocsFindTsconfig(path.dirname(configFile))];
  const seen = new Set<string>();
  while (pending.length) {
    const file = pending.pop();
    if (!file || seen.has(file)) {
      continue;
    }
    seen.add(file);
    files.add(file);
    const content = daffDocsReadInput(file);
    const extended = content === undefined ? undefined : typescript.parseConfigFileTextToJson(file, content).config?.extends;
    for (const name of typeof extended === 'string' ? [extended] : Array.isArray(extended) ? extended : []) {
      const resolved = resolveExtends(name, file);
      if (!resolved) {
        return `the tsconfig ${file} extends ${name}, which was not found`;
      }
      pending.push(resolved);
    }
  }
  return undefined;
};

/**
 * Logs the nearest lockfile to the root, and the lockfiles that are not in the folders on the way to it,
 * and adds the lockfiles that it found to `files`.
 * Returns why it can't, or `undefined` if it can.
 */
const logLockfile = (root: string, files: Set<string>): string | undefined => {
  for (let folder = root; ; folder = path.dirname(folder)) {
    const found = LOCKFILES.map((name) => path.join(folder, name)).filter((file) => daffDocsInputExists(file));
    if (found.length) {
      found.forEach((file) => {
        daffDocsReadInput(file);
        files.add(file);
      });
      return undefined;
    }
    if (path.dirname(folder) === folder) {
      return `there is no lockfile, ${LOCKFILES.join(', ')}, in ${root} or a folder above it, to stand in for node_modules`;
    }
  }
};

/**
 * Returns the files of the CommonJS modules that are loaded.
 */
const requiredFiles = (from: string): Set<string> => new Set(Object.keys(createRequire(from).cache));

/**
 * The files that loading a config read as code, by the collections of the config or by the error that loading it threw.
 */
const codeFiles = new WeakMap<object, Array<string>>();

/**
 * Returns the files that loading a config read as code, which a change to can change the config:
 * the config file, every module that loading it imported besides those in `node_modules`,
 * the tsconfig chain that it was loaded with, and the lockfile, which stands in for `node_modules`.
 * A watcher that reloads the config when one of them changes watches these files.
 *
 * @param loaded the config that {@link daffDocsLoadConfig} returned, or a copy of it with other folders,
 * or the error that it threw, which has the files that it read before it failed.
 * Returns an empty list for anything else.
 */
export const daffDocsConfigFiles = (loaded: unknown): Array<string> => {
  if (!loaded || typeof loaded !== 'object') {
    return [];
  }
  return codeFiles.get(loaded) ?? codeFiles.get((<Partial<DaffDocsConfig>>loaded).collections ?? loaded) ?? [];
};

/**
 * Loads a docs config, from `defineDocsConfig`, and returns the config that the compiler runs:
 * the collections and plugins that the builders of its sources return.
 *
 * A config can be TypeScript, and so can the builders and the card that it names by path.
 * They are compiled while they load, and the `paths` of the nearest `tsconfig.json` to the config file are applied to their imports.
 * Node.js does not need a loader flag for this.
 *
 * The compiler remembers what loading the config read, such as the modules that it imported,
 * so that a build of the config can be skipped when none of its inputs changed. See `force` of {@link daffDocsCreateCompiler}.
 *
 * @param file the config file, relative to `cwd`. If it is left out, the first of {@link DAFF_DOCS_CONFIG_FILES} that exists is used.
 * @param cwd the folder to look in.
 */
export const daffDocsLoadConfig = async (file: string | undefined, cwd: string): Promise<DaffDocsConfig> => {
  const absolute = file
    ? path.resolve(cwd, file)
    : DAFF_DOCS_CONFIG_FILES.map((name) => path.resolve(cwd, name)).find((candidate) => fs.existsSync(candidate));
  if (!absolute) {
    const error = new Error(`No config file found. Add one of ${DAFF_DOCS_CONFIG_FILES.join(', ')} or pass --config.`);
    codeFiles.set(error, DAFF_DOCS_CONFIG_FILES.map((name) => path.resolve(cwd, name)));
    throw error;
  }
  if (!fs.existsSync(absolute)) {
    const error = new Error(`Config file not found: ${absolute}`);
    codeFiles.set(error, [absolute]);
    throw error;
  }

  const inputs: DaffDocsInputLog = daffDocsCreateInputLog();
  const modules: DaffDocsModuleLog = { files: new Set(), complete: true };
  const required = requiredFiles(absolute);
  let exported: unknown;
  let builders: Array<DaffDocsBuilder<any>> = [];

  // the config file, the modules that it imported and the tsconfig files, in the order that they were read
  const files = new Set<string>([absolute]);
  const addModules = () => {
    requiredFiles(absolute).forEach((loaded) => {
      if (!required.has(loaded)) {
        modules.files.add(loaded);
      }
    });
    modules.files.forEach((loaded) => {
      if (!isDependency(loaded)) {
        files.add(loaded);
      }
    });
  };

  let config: DaffDocsConfig;
  try {
    config = await daffDocsLogInputs(inputs, () => daffDocsWithTypeScript(absolute, async () => {
      daffDocsReadInput(absolute);
      exported = await importConfig(absolute);
      if (!exported) {
        throw new Error(`${absolute} has no default export`);
      }
      if (!Array.isArray((<Partial<DaffDocsSiteConfig>>exported).trees)) {
        throw new Error(`${absolute} has no trees. Export a config from defineDocsConfig.`);
      }
      const resolved = await daffDocsResolveConfigWithBuilders(<DaffDocsSiteConfig>exported, absolute);
      builders = resolved.builders;
      return resolved.config;
    }, modules));
  } catch (error) {
    if (error && typeof error === 'object') {
      addModules();
      daffDocsLogInputs(daffDocsCreateInputLog(), () => logTsconfig(absolute, files));
      codeFiles.set(error, Array.from(files));
    }
    throw error;
  }

  const untracked = daffDocsLogInputs(inputs, () => {
    addModules();
    logModules(absolute, modules.files);
    const uncacheableBuilder = builders.find((builder) => !builder.cacheable);
    // the tsconfig and lockfile are listed even when the build can't be skipped, since a watcher reloads the config when they change
    const tsconfig = logTsconfig(absolute, files);
    const lockfile = logLockfile(path.resolve(config.root ?? cwd), files);
    return !modules.complete ? 'the modules that the config imported could not be listed'
      : uncacheableBuilder ? `the builder ${uncacheableBuilder.name} is not cacheable`
        : tsconfig ?? lockfile;
  });
  codeFiles.set(config.collections, Array.from(files));

  daffDocsSetConfigSource(config, {
    file: absolute,
    inputs,
    exported,
    untracked,
    collections: config.collections,
    plugins: config.plugins,
    card: config.openGraph?.card,
  });
  return config;
};
