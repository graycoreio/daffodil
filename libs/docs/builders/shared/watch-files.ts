import type { FSWatcher } from 'chokidar';
import * as path from 'node:path';

/**
 * Options for {@link daffDocsWatchFiles}.
 */
export interface DaffDocsWatchFilesOptions {
  /**
   * How long to wait for more changes before `onChange` is called. Defaults to 50.
   */
  debounceMs?: number;
  /**
   * Called when the watcher fails. Watching continues.
   */
  onError?: (error: unknown) => void;
}

/**
 * A running watch of a list of files.
 */
export interface DaffDocsFileWatcher {
  /**
   * Watches these files instead of the ones that it watched.
   */
  set: (files: Iterable<string>) => void;
  /**
   * Stops watching. `onChange` is not called after it.
   */
  close: () => Promise<void>;
}

/**
 * Watches a list of files, such as the files of a config that {@link daffDocsConfigFiles} returns,
 * and calls `onChange` once after one or more of them change, are added, or are removed.
 *
 * Resolves once the watcher is ready.
 */
export const daffDocsWatchFiles = async (
  files: Iterable<string>,
  onChange: () => void,
  options: DaffDocsWatchFilesOptions = {},
): Promise<DaffDocsFileWatcher> => {
  const { debounceMs = 50, onError } = options;
  let watched = new Set(Array.from(files, (file) => path.resolve(file)));
  // the folders of the files are watched, so that a file that is created, or replaced by an editor, is seen
  const foldersOf = (list: Set<string>) => new Set(Array.from(list, (file) => path.dirname(file)));
  let folders = foldersOf(watched);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;

  const { watch } = await import('chokidar');
  const watcher: FSWatcher = watch(Array.from(folders), {
    ignoreInitial: true,
    depth: 0,
    ignored: (file) => {
      const absolute = path.resolve(file);
      return !watched.has(absolute) && !folders.has(absolute);
    },
  });
  watcher.on('all', (event, file) => {
    if (closed || !watched.has(path.resolve(file))) {
      return;
    }
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = undefined;
      onChange();
    }, debounceMs);
  });
  watcher.on('error', (error) => onError?.(error));
  // a watcher of no folders is never ready
  if (folders.size > 0) {
    await new Promise<void>((resolve) => watcher.once('ready', () => resolve()));
  }

  return {
    set: (next) => {
      watched = new Set(Array.from(next, (file) => path.resolve(file)));
      const nextFolders = foldersOf(watched);
      const added = Array.from(nextFolders).filter((folder) => !folders.has(folder));
      const removed = Array.from(folders).filter((folder) => !nextFolders.has(folder));
      folders = nextFolders;
      if (added.length > 0) {
        watcher.add(added);
      }
      if (removed.length > 0) {
        watcher.unwatch(removed);
      }
    },
    close: async () => {
      closed = true;
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
      await watcher.close();
    },
  };
};
