import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import { globSync } from 'tinyglobby';

/**
 * The hash of the content of a file, as the compiler compares inputs and outputs.
 */
export const daffDocsHash = (content: string | Buffer): string => createHash('sha1').update(content).digest('hex');

/**
 * What a build saw of a file: the hash of its content, {@link DAFF_DOCS_INPUT_EXISTS} when the build only asked
 * whether it exists, or `null` when it does not exist.
 */
export type DaffDocsInputState = string | null;

/**
 * The state of a file whose content the build did not read, only whether it exists.
 */
export const DAFF_DOCS_INPUT_EXISTS = 'exists';

/**
 * A glob whose matches a build depends on: a file or folder that starts or stops matching changes the output.
 */
export interface DaffDocsGlobInput {
  /**
   * The absolute folder that the patterns are relative to.
   */
  cwd: string;
  patterns: Array<string>;
  ignore: Array<string>;
  /**
   * Whether the glob matches folders instead of files.
   */
  directories: boolean;
}

/**
 * The inputs that a build or a config load read, as they were when they were read.
 */
export interface DaffDocsInputLog {
  /**
   * The state of each file, by absolute path.
   */
  files: Map<string, DaffDocsInputState>;
  /**
   * The hash of the entries of each folder that was listed, or `null` when it does not exist, by absolute path.
   */
  folders: Map<string, string | null>;
  /**
   * The hash of the matches of each glob, by {@link daffDocsGlobKey}.
   */
  globs: Map<string, { glob: DaffDocsGlobInput; result: string }>;
  /**
   * Why the log does not describe one state of the inputs, such as a file that changed while the build read it.
   */
  unstable?: string;
}

/**
 * Creates an empty log.
 */
export const daffDocsCreateInputLog = (): DaffDocsInputLog => ({ files: new Map(), folders: new Map(), globs: new Map() });

/**
 * The storage of the log of the running build or config load.
 * It is shared by every copy of the compiler in the process, such as the CommonJS and the ESM builds,
 * since a config can load the helpers from another copy than the one that runs the build.
 */
const STORAGE_KEY = Symbol.for('@daffodil/docs-compiler/inputs/1');
const storage: AsyncLocalStorage<DaffDocsInputLog> = (<any>globalThis)[STORAGE_KEY] ??= new AsyncLocalStorage<DaffDocsInputLog>();

/**
 * Runs `fn` while the inputs that it reads through the compiler's helpers are logged in `log`.
 */
export const daffDocsLogInputs = <T>(log: DaffDocsInputLog, fn: () => T): T => storage.run(log, fn);

const unstable = (log: DaffDocsInputLog, reason: string): void => {
  log.unstable ??= reason;
};

/**
 * Logs what the running build saw of a file. A file that is seen twice in one build with two states changed while it was read.
 */
export const daffDocsLogFile = (file: string, state: DaffDocsInputState): void => {
  const log = storage.getStore();
  if (!log) {
    return;
  }
  const known = log.files.get(file);
  if (known === undefined || known === DAFF_DOCS_INPUT_EXISTS && state !== null) {
    log.files.set(file, state);
  } else if (known !== state && !(state === DAFF_DOCS_INPUT_EXISTS && known !== null)) {
    unstable(log, `${file} changed while it was read`);
  }
};

/**
 * Returns the hash of the entries of a folder: their names, with a slash after the folders.
 */
export const daffDocsFolderHash = (entries: ReadonlyArray<fs.Dirent>): string =>
  daffDocsHash(entries.map((entry) => entry.isDirectory() ? `${entry.name}/` : entry.name).sort().join('\n'));

const logFolder = (folder: string, state: string | null): void => {
  const log = storage.getStore();
  if (!log) {
    return;
  }
  const known = log.folders.get(folder);
  if (known === undefined) {
    log.folders.set(folder, state);
  } else if (known !== state) {
    unstable(log, `${folder} changed while it was listed`);
  }
};

/**
 * The key of a glob in a log.
 */
export const daffDocsGlobKey = (glob: DaffDocsGlobInput): string =>
  JSON.stringify([glob.cwd, glob.patterns, glob.ignore, glob.directories]);

/**
 * Returns the matches of a glob, sorted, with forward slashes and without a trailing slash.
 */
export const daffDocsRunGlob = (glob: DaffDocsGlobInput): Array<string> =>
  globSync(glob.patterns, { cwd: glob.cwd, ignore: glob.ignore, onlyFiles: !glob.directories, onlyDirectories: glob.directories })
    .map((match) => match.replaceAll('\\', '/').replace(/\/$/, ''))
    .sort();

/**
 * Logs the matches of a glob that the running build used, in any order.
 */
export const daffDocsLogGlob = (glob: DaffDocsGlobInput, matches: ReadonlyArray<string>): void => {
  const log = storage.getStore();
  if (!log) {
    return;
  }
  const key = daffDocsGlobKey(glob);
  const result = daffDocsHash(Array.from(new Set(matches)).sort().join('\n'));
  const known = log.globs.get(key);
  if (!known) {
    log.globs.set(key, { glob, result });
  } else if (known.result !== result) {
    unstable(log, `the matches of ${glob.patterns.join(', ')} in ${glob.cwd} changed while they were listed`);
  }
};

/**
 * Whether an error says that a file or folder does not exist.
 */
const isMissing = (error: unknown): boolean =>
  ['ENOENT', 'ENOTDIR'].includes((<NodeJS.ErrnoException>error)?.code ?? '');

/**
 * Reads a text file that the output depends on. Returns `undefined` if it does not exist.
 *
 * A plugin or builder that reads files with this helper, and the other helpers of the compiler, has its inputs
 * known to the compiler, so that a build can be skipped when none of them changed. See `cacheable`.
 */
export const daffDocsReadInput = (file: string): string | undefined => {
  let content: string;
  try {
    content = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (isMissing(error)) {
      daffDocsLogFile(file, null);
      return undefined;
    }
    throw error;
  }
  daffDocsLogFile(file, daffDocsHash(content));
  return content;
};

/**
 * Reads the bytes of a file that the output depends on, such as an image. Returns `undefined` if it does not exist.
 * Its inputs are known to the compiler like those of {@link daffDocsReadInput}.
 */
export const daffDocsReadInputBytes = (file: string): Buffer | undefined => {
  let content: Buffer;
  try {
    content = fs.readFileSync(file);
  } catch (error) {
    if (isMissing(error)) {
      daffDocsLogFile(file, null);
      return undefined;
    }
    throw error;
  }
  daffDocsLogFile(file, daffDocsHash(content));
  return content;
};

/**
 * Returns whether a file or folder that the output depends on exists.
 */
export const daffDocsInputExists = (file: string): boolean => {
  const exists = fs.existsSync(file);
  daffDocsLogFile(file, exists ? DAFF_DOCS_INPUT_EXISTS : null);
  return exists;
};

/**
 * Lists the entries of a folder that the output depends on, like `fs.readdirSync` with `withFileTypes`.
 * Throws if the folder does not exist.
 */
export const daffDocsReadInputFolder = (folder: string): Array<fs.Dirent> => {
  let entries: Array<fs.Dirent>;
  try {
    entries = fs.readdirSync(folder, { withFileTypes: true });
  } catch (error) {
    if (isMissing(error)) {
      logFolder(folder, null);
    }
    throw error;
  }
  logFolder(folder, daffDocsFolderHash(entries));
  return entries;
};

/**
 * Adds the inputs of one log to another. The states of `from` replace those of `into`.
 */
export const daffDocsMergeInputLog = (into: DaffDocsInputLog, from: DaffDocsInputLog): void => {
  from.files.forEach((state, file) => {
    // a file whose content is known stays known when a later build only asks whether it exists
    if (!(state === DAFF_DOCS_INPUT_EXISTS && into.files.get(file))) {
      into.files.set(file, state);
    }
  });
  from.folders.forEach((state, folder) => into.folders.set(folder, state));
  from.globs.forEach((glob, key) => into.globs.set(key, glob));
};
