import * as fs from 'node:fs';
import * as path from 'node:path';

import {
  type DaffDocsCompilerIdentity,
  daffDocsCompilerIdentity,
} from './identity';
import {
  DAFF_DOCS_INPUT_EXISTS,
  daffDocsFolderHash,
  type DaffDocsGlobInput,
  daffDocsGlobKey,
  daffDocsHash,
  type DaffDocsInputLog,
  type DaffDocsInputState,
  daffDocsRunGlob,
} from './inputs';
import {
  type DaffDocsConfigSource,
  daffDocsStableStringify,
} from './source';
import type { DaffDocsConfig } from '../model/public_api';

/**
 * The file in the output folder that holds the fingerprint of the last build that succeeded:
 * the hash of every input and output, with the warnings of the build.
 * Only the compiler reads it, so it is not served with the docs.
 */
export const DAFF_DOCS_FINGERPRINT_FILE = '.docs-compiler-fingerprint.json';

/**
 * The version of the format of the fingerprint file. A file of another version is ignored.
 */
const FORMAT = 1;

interface StoredGlob extends DaffDocsGlobInput {
  result: string;
}

/**
 * The fingerprint file. Paths of inputs are relative to the root, paths of outputs to the output folder.
 */
interface StoredFingerprint {
  format: number;
  compiler: DaffDocsCompilerIdentity;
  /**
   * The hash of the options of the config.
   */
  options: string;
  files: Record<string, DaffDocsInputState>;
  folders: Record<string, string | null>;
  globs: Array<StoredGlob>;
  outputs: Record<string, string>;
  /**
   * What the build returned, to return it again when the build is skipped.
   */
  result: {
    files: Array<string>;
    warnings: Array<string>;
  };
}

/**
 * What the last build returned, when the docs are up to date.
 */
export interface DaffDocsUpToDate {
  /**
   * The absolute paths of the files that the last build read or depends on.
   */
  files: Array<string>;
  warnings: Array<string>;
  /**
   * How many output files there are.
   */
  outputs: number;
}

/**
 * Whether the docs are up to date: what the last build returned, or why the docs need a build.
 */
export type DaffDocsFingerprintCheck = { upToDate: true; last: DaffDocsUpToDate } | { upToDate: false; reason: string };

const toRelative = (from: string, file: string): string => path.relative(from, file).split(path.sep).join('/');

const fingerprintFile = (outDir: string): string => path.join(outDir, DAFF_DOCS_FINGERPRINT_FILE);

const byKey = ([a]: [string, unknown], [b]: [string, unknown]): number => a < b ? -1 : a > b ? 1 : 0;

const readIfExists = (file: string): string | undefined => {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return undefined;
  }
};

/**
 * The hash of everything in the config that is not a function. The functions are in modules that are inputs of their own.
 */
const optionsHash = (config: DaffDocsConfig, root: string, outDir: string, source: DaffDocsConfigSource): string =>
  daffDocsHash(daffDocsStableStringify({
    root,
    outDir,
    routesFile: config.routesFile,
    deadLinks: config.deadLinks,
    openGraph: config.openGraph,
    collections: config.collections,
    plugins: config.plugins,
    exported: source.exported,
  }));

/**
 * Returns the state of a file now. Only asks whether it exists when that is all that the build asked.
 */
const fileState = (file: string, existsOnly: boolean): DaffDocsInputState => {
  if (existsOnly) {
    return fs.existsSync(file) ? DAFF_DOCS_INPUT_EXISTS : null;
  }
  try {
    return daffDocsHash(fs.readFileSync(file));
  } catch (error) {
    // a file that the build only found to exist, such as a folder, can't be read
    return (<NodeJS.ErrnoException>error).code === 'EISDIR' ? DAFF_DOCS_INPUT_EXISTS : null;
  }
};

const folderState = (folder: string): string | null => {
  try {
    return daffDocsFolderHash(fs.readdirSync(folder, { withFileTypes: true }));
  } catch {
    return null;
  }
};

/**
 * Whether a state that was logged now matches a stored one. A file that only has to exist matches a file with a hash.
 */
const matches = (stored: DaffDocsInputState | undefined, current: DaffDocsInputState): boolean =>
  stored === current || current === DAFF_DOCS_INPUT_EXISTS && typeof stored === 'string';

const describeChange = (name: string, stored: DaffDocsInputState | undefined, current: DaffDocsInputState): string =>
  stored === undefined ? `${name} is a new input`
    : stored === null ? `${name} was added`
      : current === null ? `${name} was removed`
        : `${name} changed`;

const readFingerprint = (outDir: string): StoredFingerprint | undefined => {
  try {
    return JSON.parse(readIfExists(fingerprintFile(outDir)) ?? '');
  } catch {
    return undefined;
  }
};

/**
 * Checks whether the docs that the last build wrote are up to date: whether the fingerprint that it saved
 * matches the inputs and outputs as they are now.
 * Any doubt is a reason to build, such as a fingerprint that can't be read or is of another format.
 *
 * @param source where the config came from, with what loading it read.
 */
export const daffDocsCheckFingerprint = (
  config: DaffDocsConfig,
  root: string,
  outDir: string,
  source: DaffDocsConfigSource,
): DaffDocsFingerprintCheck => {
  const miss = (reason: string): DaffDocsFingerprintCheck => ({ upToDate: false, reason });
  const stored = readFingerprint(outDir);
  if (!stored) {
    return miss('there is no fingerprint of an earlier build');
  }
  if (stored.format !== FORMAT || !stored.files || !stored.folders || !Array.isArray(stored.globs) || !stored.outputs || !stored.result) {
    return miss('the fingerprint is of another format');
  }
  const identity = daffDocsCompilerIdentity();
  if (!identity || daffDocsStableStringify(identity) !== daffDocsStableStringify(stored.compiler)) {
    return miss('the compiler changed');
  }
  if (optionsHash(config, root, outDir, source) !== stored.options) {
    return miss('the options of the config changed');
  }

  // what loading the config read now must be what it read before
  for (const [file, state] of source.inputs.files) {
    const name = toRelative(root, file);
    if (!matches(stored.files[name], state)) {
      return miss(describeChange(name, stored.files[name], state));
    }
  }
  for (const [folder, state] of source.inputs.folders) {
    const name = toRelative(root, folder);
    if (stored.folders[name] !== state) {
      return miss(`the entries of ${name} changed`);
    }
  }
  const storedGlobs = new Map(stored.globs.map((glob) => [daffDocsGlobKey({ ...glob, cwd: path.resolve(root, glob.cwd) }), glob.result]));
  for (const [key, { glob, result }] of source.inputs.globs) {
    if (storedGlobs.get(key) !== result) {
      return miss(`the matches of ${glob.patterns.join(', ')} in ${toRelative(root, glob.cwd) || '.'} changed`);
    }
  }

  for (const [name, state] of Object.entries(stored.files)) {
    const current = fileState(path.resolve(root, name), state === DAFF_DOCS_INPUT_EXISTS);
    if (current !== state) {
      return miss(describeChange(name, state, current));
    }
  }
  for (const [name, state] of Object.entries(stored.folders)) {
    if (folderState(path.resolve(root, name)) !== state) {
      return miss(`the entries of ${name} changed`);
    }
  }
  for (const glob of stored.globs) {
    const cwd = path.resolve(root, glob.cwd);
    if (daffDocsHash(daffDocsRunGlob({ ...glob, cwd }).join('\n')) !== glob.result) {
      return miss(`the matches of ${glob.patterns.join(', ')} in ${glob.cwd || '.'} changed`);
    }
  }

  for (const [name, hash] of Object.entries(stored.outputs)) {
    let content: Buffer;
    try {
      content = fs.readFileSync(path.join(outDir, name));
    } catch {
      return miss(`the output ${name} is missing`);
    }
    if (daffDocsHash(content) !== hash) {
      return miss(`the output ${name} changed`);
    }
  }

  return {
    upToDate: true,
    last: {
      files: stored.result.files.map((file) => path.resolve(root, file)),
      warnings: stored.result.warnings,
      outputs: Object.keys(stored.outputs).length,
    },
  };
};

/**
 * What a build that succeeded read and wrote, to save as its fingerprint.
 */
export interface DaffDocsFingerprintBuild {
  config: DaffDocsConfig;
  root: string;
  outDir: string;
  source: DaffDocsConfigSource;
  /**
   * What the builds of the compiler read so far, and what loading the config read.
   */
  inputs: DaffDocsInputLog;
  /**
   * The absolute paths of the files that the build read or depends on, as it returned them.
   */
  files: ReadonlyArray<string>;
  warnings: ReadonlyArray<string>;
  /**
   * The hash of every output file, by its path relative to the output folder.
   */
  outputs: ReadonlyMap<string, string>;
  /**
   * When the build started, from `Date.now()`.
   */
  startedAt: number;
}

/**
 * How long before the start of a build a file must have last changed, for the fingerprint to hash it after the build.
 * It covers file systems that store modification times in whole seconds or two.
 */
const SETTLED_MS = 2000;

/**
 * Saves the fingerprint of a build that succeeded.
 * A build that fails saves nothing. The fingerprint of an earlier build can stay, since it only matches
 * the inputs and outputs of that build: a failed build that changed an output, or whose inputs changed, does not match it.
 * The inputs are hashed as the build read them, so a file that changed during the build does not match it.
 * A file that the build returned without the compiler seeing it read is hashed now, if it last changed well
 * before the build started. Otherwise no fingerprint is saved, and the next process builds the docs.
 *
 * Returns why no fingerprint was saved, or `undefined` if it was saved.
 */
export const daffDocsSaveFingerprint = (build: DaffDocsFingerprintBuild): string | undefined => {
  const { root, outDir, inputs } = build;
  const identity = daffDocsCompilerIdentity();
  if (!identity) {
    return 'the file of the compiler is not known';
  }
  if (inputs.unstable) {
    return inputs.unstable;
  }

  const files: Record<string, DaffDocsInputState> = {};
  Array.from(inputs.files).sort(byKey).forEach(([file, state]) => {
    files[toRelative(root, file)] = state;
  });
  for (const file of build.files) {
    const name = toRelative(root, file);
    if (files[name] !== undefined && files[name] !== DAFF_DOCS_INPUT_EXISTS) {
      continue;
    }
    let stat: fs.Stats;
    try {
      stat = fs.statSync(file);
    } catch {
      return `${name} was removed during the build`;
    }
    if (stat.mtimeMs >= build.startedAt - SETTLED_MS) {
      return `${name} changed around the start of the build`;
    }
    files[name] = stat.isDirectory() ? DAFF_DOCS_INPUT_EXISTS : daffDocsHash(fs.readFileSync(file));
  }

  const folders: Record<string, string | null> = {};
  Array.from(inputs.folders).sort(byKey).forEach(([folder, state]) => {
    folders[toRelative(root, folder)] = state;
  });

  const fingerprint: StoredFingerprint = {
    format: FORMAT,
    compiler: identity,
    options: optionsHash(build.config, root, outDir, build.source),
    files,
    folders,
    globs: Array.from(inputs.globs).sort(byKey).map(([, { glob, result }]) => ({ ...glob, cwd: toRelative(root, glob.cwd), result })),
    outputs: Object.fromEntries(Array.from(build.outputs).sort(byKey)),
    result: {
      files: build.files.map((file) => toRelative(root, file)),
      warnings: [...build.warnings],
    },
  };

  const target = fingerprintFile(outDir);
  const content = JSON.stringify(fingerprint);
  // a build that changed nothing leaves the file alone, so that tools that watch the output folder see no change
  if (readIfExists(target) !== content) {
    const temporary = `${target}.${process.pid}.tmp`;
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(temporary, content);
    fs.renameSync(temporary, target);
  }
  return undefined;
};
