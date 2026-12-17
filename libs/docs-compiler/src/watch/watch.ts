import type { FSWatcher } from 'chokidar';
import * as path from 'node:path';

import type { DaffDocsConfig } from '../model/public_api';
import type { DaffDocsBuildResult } from '../pipeline/compile';

/**
 * Options for the `watch` method of a compiler.
 */
export interface DaffDocsWatchOptions {
  /**
   * Called after every build that succeeds, including the first.
   */
  onBuild?: (result: DaffDocsBuildResult) => void;
  /**
   * Called when a build fails. Watching continues.
   */
  onError?: (error: unknown) => void;
  /**
   * How long to wait for more changes before building. Defaults to 50.
   */
  debounceMs?: number;
  /**
   * Waits for it after the first build, before it watches the files and fills its caches after a skipped first build.
   * The first scan of the files and that build compete for the file system with other work that starts at the same
   * time, such as a dev server. A change before then is read by the build that fills the caches, or the next one.
   */
  watchAfter?: PromiseLike<unknown>;
}

/**
 * A running watch.
 */
export interface DaffDocsWatcher {
  /**
   * Stops watching and waits for a running build to finish. The compiler can build again after it.
   */
  close: () => Promise<void>;
}

/**
 * Returns the extensions that a glob's file names end with, like `.md`.
 * Returns `null` if the glob can match any extension.
 */
const globExtensions = (glob: string): Array<string> | null => {
  const name = glob.split('/').pop() ?? '';
  const braces = /\.\{([\w.,-]+)\}$/.exec(name);
  if (braces) {
    return braces[1].split(',').map((extension) => `.${extension}`);
  }
  const single = /(\.[\w-]+)$/.exec(name);
  return single ? [single[1]] : null;
};

/**
 * Returns whether the path is the folder or inside it.
 */
const isInside = (file: string, folder: string): boolean =>
  file === folder || file.startsWith(folder.endsWith(path.sep) ? folder : `${folder}${path.sep}`);

/**
 * Whether two lists of warnings are the same.
 */
const sameWarnings = (a: ReadonlyArray<string>, b: ReadonlyArray<string>): boolean =>
  a.length === b.length && a.every((warning, i) => warning === b[i]);

/**
 * Builds the docs, then builds them again whenever a source file changes.
 * Every build after the first one is incremental.
 *
 * The first build is skipped when the docs are up to date and it is the first one of the compiler.
 * The compiler then knows nothing of the sources, so the docs are built again once the watcher is ready, in the background,
 * so that the build after the first change is incremental. That build writes no file that is up to date,
 * and `onBuild` is only called for it if it wrote or removed a file, or its warnings differ.
 * With `watchAfter`, the docs are built again that way after any first build, since the watcher starts later.
 *
 * Resolves after the first build, once the file watcher is ready.
 *
 * @param compile builds the docs, with the caches of the compiler.
 */
export const watchDocs = async (
  config: DaffDocsConfig,
  compile: () => Promise<DaffDocsBuildResult>,
  options: DaffDocsWatchOptions = {},
): Promise<DaffDocsWatcher> => {
  const { onBuild, onError, debounceMs = 50, watchAfter } = options;
  const root = path.resolve(config.root ?? process.cwd());
  const outDir = path.resolve(root, config.outDir);
  const bases = Array.from(new Set(config.collections.map((collection) => path.resolve(root, collection.base))));
  const globExtensionLists = config.collections.flatMap((collection) => collection.include).map(globExtensions);
  const extensions = globExtensionLists.some((list) => list === null)
    ? null
    : new Set(globExtensionLists.flat());

  // the files of the last build that succeeded
  let files = new Set<string>();
  // watched files outside the bases
  let extraFiles = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: Promise<void> | undefined;
  let pending = false;
  let closed = false;
  // the result of the first build, until the build that runs once the watcher is ready, which is only reported if it differs
  let quiet: DaffDocsBuildResult | undefined;
  let skipped = false;
  let latest: DaffDocsBuildResult | undefined;
  // the watcher starts after the first build
  const watching: { watcher?: FSWatcher } = {};

  const updateExtraFiles = (result: DaffDocsBuildResult) => {
    const next = new Set(result.files.filter((file) => !bases.some((base) => isInside(file, base))));
    const added = Array.from(next).filter((file) => !extraFiles.has(file));
    const removed = Array.from(extraFiles).filter((file) => !next.has(file));
    extraFiles = next;
    if (added.length > 0) {
      watching.watcher?.add(added);
    }
    if (removed.length > 0) {
      watching.watcher?.unwatch(removed);
    }
  };

  const build = async (): Promise<void> => {
    const last = quiet;
    quiet = undefined;
    try {
      const result = await compile();
      files = new Set(result.files);
      if (!closed) {
        updateExtraFiles(result);
      }
      skipped = result.upToDate;
      latest = result;
      if (!last || result.written.length || result.removed.length || !sameWarnings(last.warnings, result.warnings)) {
        onBuild?.(result);
      }
    } catch (error) {
      onError?.(error);
    }
  };

  const run = async (): Promise<void> => {
    timer = undefined;
    if (running) {
      pending = true;
      return;
    }
    running = build();
    await running;
    running = undefined;
    // changes that came in during the build cause exactly one more build
    if (pending && !closed) {
      pending = false;
      timer ??= setTimeout(run, debounceMs);
    }
  };

  const schedule = () => {
    if (closed) {
      return;
    }
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(run, debounceMs);
  };

  const isRelevant = (event: string, file: string): boolean => {
    const absolute = path.resolve(file);
    if (event === 'addDir') {
      return false;
    }
    if (event === 'unlinkDir') {
      return Array.from(files).some((known) => isInside(known, absolute));
    }
    return files.has(absolute)
      || extraFiles.has(absolute)
      || !extensions
      || extensions.has(path.extname(absolute));
  };

  // the first build runs before the watcher starts, so that it can watch the files outside the bases from the start
  await run();
  await watchAfter;

  const { watch } = await import('chokidar');
  const active = watch([...bases, ...extraFiles], {
    ignoreInitial: true,
    ignored: (file) => {
      const absolute = path.resolve(file);
      if (extraFiles.has(absolute) || bases.includes(absolute)) {
        return false;
      }
      const name = path.basename(absolute);
      return name === 'node_modules' || name.startsWith('.') || isInside(absolute, outDir);
    },
  });
  watching.watcher = active;

  active.on('all', (event, file) => {
    if (isRelevant(event, file)) {
      schedule();
    }
  });
  active.on('error', (error) => onError?.(error));

  await new Promise<void>((resolve) => active.once('ready', () => resolve()));

  if ((skipped || watchAfter) && !closed) {
    // a change from now on is seen by the watcher, and one from before is read by this build
    quiet = latest;
    void run();
  }

  return {
    close: async () => {
      closed = true;
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
      await active.close();
      await running;
    },
  };
};
