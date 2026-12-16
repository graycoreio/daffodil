import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';

import {
  type DaffDocsBuildResult,
  type DaffDocsConfig,
} from '@daffodil/docs-compiler';

import {
  type DaffDocsBuilderConfigLocation,
  daffDocsErrorMessage,
} from '../shared/load-config.ts';
import {
  type DaffDocsFileWatcher,
  daffDocsWatchFiles,
} from '../shared/watch-files.ts';

/**
 * The folders of a docs config that the dev server needs to serve the docs.
 */
export type DaffDocsServedConfig = Pick<DaffDocsConfig, 'outDir' | 'routesFile'>;

/**
 * What the docs that a dev server compiles report.
 */
export interface DaffDocsThreadEvents {
  /**
   * Called after every docs build that succeeds, with what it did. The result has no graph and no files.
   */
  onBuild: (result: DaffDocsBuildResult) => void;
  /**
   * Called with the message of a docs build that fails, or of a config that can't be loaded.
   * `kind` is `config` for a config that can't be loaded.
   */
  onError: (message: string, kind?: 'build' | 'config') => void;
  /**
   * Called when the config changed and the docs start to reload it.
   * The reload ends with the next build, config error or notice. Defaults to printing `Reloading docs...`.
   */
  onReload?: () => void;
  /**
   * Called with what the docs do when their config changes, such as a change that needs a restart.
   * Defaults to printing it.
   */
  onNotice?: (level: 'info' | 'warn', message: string) => void;
}

/**
 * The docs that a dev server compiles and watches.
 */
export interface DaffDocsThread {
  /**
   * The folders of the docs config, once it loaded. Rejects if it can't be loaded.
   */
  config: Promise<DaffDocsServedConfig>;
  /**
   * Tells the docs that the app is served, so that they start to watch their sources.
   * Until then, the docs are built once, if they are not up to date, so that they do not compete with the first build of the app.
   * A change before then is built once they watch.
   */
  served: () => void;
  /**
   * Stops watching the docs.
   */
  close: () => Promise<void>;
}

/**
 * How the docs are compiled, besides the config.
 */
export interface DaffDocsThreadOptions {
  /**
   * The folder to write the docs to instead of the `outDir` of the config, relative to the workspace root.
   */
  outDir?: string;
  /**
   * Whether to build the docs first even if they are up to date.
   */
  force?: boolean;
  /**
   * Whether the docs wait for `served` before they watch their sources. Defaults to `true`.
   * Without it, `served` does nothing.
   */
  waitForServed?: boolean;
}

/**
 * Compiles and watches the docs of the config at a location, until it is closed.
 */
export type DaffDocsStartDocs = (location: DaffDocsBuilderConfigLocation, events: DaffDocsThreadEvents, options?: DaffDocsThreadOptions) => DaffDocsThread;

/**
 * What the worker is started with.
 */
export interface DaffDocsWorkerData {
  location: DaffDocsBuilderConfigLocation;
  outDir?: string;
  force?: boolean;
  waitForServed: boolean;
}

/**
 * The messages that the worker sends.
 * A config comes with the files that loading it read as code, and so does a config that can't be loaded.
 */
export type DaffDocsWorkerMessage =
  | { type: 'config'; config: DaffDocsServedConfig; files: Array<string> }
  | { type: 'build'; result: DaffDocsBuildResult }
  | { type: 'error'; message: string; config?: boolean; files?: Array<string> }
  | { type: 'log'; level: 'log' | 'info' | 'warn' | 'error' | 'debug'; text: string };

/**
 * How long a worker gets to stop its watcher before it is terminated.
 */
const CLOSE_TIMEOUT_MS = 3000;

/**
 * Returns the file of this module.
 * When the builders run from their TypeScript sources, this module is ESM, which has no `__filename`,
 * and `import.meta` can't be in the CommonJS build, so the file is taken from the call site.
 */
const moduleFile = (): string => {
  if (typeof __filename === 'string') {
    return __filename;
  }
  const original = Error.prepareStackTrace;
  try {
    Error.prepareStackTrace = (_, stack) => stack;
    const name = (new Error().stack as unknown as Array<NodeJS.CallSite>)[0]?.getFileName() ?? '';
    return name.startsWith('file:') ? fileURLToPath(name) : name;
  } finally {
    Error.prepareStackTrace = original;
  }
};

/**
 * Returns the entry file of the docs worker, next to this file: `docs-worker.ts` in the sources, `docs-worker.js` when built.
 */
export const daffDocsWorkerFile = (): string => {
  const file = moduleFile();
  return path.join(path.dirname(file), `docs-worker${path.extname(file)}`);
};

/**
 * A config that a worker loaded, with the files that loading it read as code.
 */
interface LoadedConfig {
  config: DaffDocsServedConfig;
  files: Array<string>;
}

/**
 * A config that a worker could not load, with the files that it read as code before it failed.
 */
class ConfigError extends Error {
  readonly files: Array<string>;

  constructor(message: string, files: Array<string>) {
    super(message);
    this.files = files;
  }
}

/**
 * One worker, which loads the config once.
 */
interface DocsWorker {
  /**
   * Resolves with the config once it loaded. Rejects with a {@link ConfigError} if it can't be loaded,
   * or with an error if the worker stops first.
   */
  loaded: Promise<LoadedConfig>;
  /**
   * Starts to compile and watch the docs of the config.
   */
  start: (served: boolean) => void;
  served: () => void;
  /**
   * Stops the worker after its running build, and resolves once it stopped.
   *
   * @param timeoutMs how long to wait before the worker is terminated, even in the middle of a build.
   * Without it, the build always finishes, so that the docs are not left half written.
   */
  stop: (timeoutMs?: number) => Promise<void>;
}

/**
 * Compiles and watches the docs in a worker thread, so that the dev server does not wait for them,
 * and the builds do not hold up the thread that serves the app.
 *
 * The worker loads the config itself, from its location, since a config has functions, which can't be sent to a worker.
 * What the worker prints comes to this thread as messages, so it is printed in order with the builds.
 * The worker does not keep the process running. It stops when the process does.
 *
 * When the config file, or a file that loading it read as code, changes, the config is loaded again in a new worker,
 * since a module is only evaluated once in a thread. While it loads, the old worker keeps the docs and keeps watching.
 * If it loads, the old worker stops after its running build, and the new one builds the docs and watches their sources,
 * so only one worker writes the docs at a time. If it can't be loaded, its error is reported and the old worker
 * keeps going. A config whose `outDir` changed is not applied, since the dev server serves the old folder:
 * it is reported as needing a restart. The files are watched again after every load, so a module that the config
 * starts or stops importing is watched from then on.
 */
export const daffDocsStartDocsWorker: DaffDocsStartDocs = (location, events, options = {}) => {
  const data: DaffDocsWorkerData = {
    location,
    outDir: options.outDir,
    force: options.force,
    waitForServed: options.waitForServed ?? true,
  };
  const notice = events.onNotice ?? ((level, message) => {
    // eslint-disable-next-line no-console
    console[level](message);
  });
  const onReload = events.onReload ?? (() => {
    // eslint-disable-next-line no-console
    console.info('Reloading docs...');
  });
  const relative = (folder: string) => path.relative(location.workspaceRoot, folder) || '.';
  // the workers that run, including one that loads a config while another builds the docs
  const workers = new Set<DocsWorker>();
  let active: DocsWorker | undefined;
  let activeConfig: DaffDocsServedConfig | undefined;
  let isServed = false;
  let closed = false;

  const spawn = (): DocsWorker => {
    const worker = new Worker(daffDocsWorkerFile(), { workerData: data });
    worker.unref();

    let settle: { resolve: (loaded: LoadedConfig) => void; reject: (error: Error) => void } | undefined;
    const loaded = new Promise<LoadedConfig>((resolve, reject) => {
      settle = { resolve, reject };
    });
    // a worker whose config can't be loaded is reported by the caller of `loaded`
    loaded.catch(() => undefined);
    const exited = new Promise<void>((resolve) => worker.once('exit', () => resolve()));
    // whether the worker was asked to stop, or stopped with an error that was reported
    let stopped = false;
    const handle: DocsWorker = {
      loaded,
      start: (served) => {
        worker.postMessage({ type: 'start' });
        if (served) {
          worker.postMessage({ type: 'served' });
        }
      },
      served: () => {
        if (!stopped) {
          worker.postMessage({ type: 'served' });
        }
      },
      stop: async (timeoutMs) => {
        stopped = true;
        worker.postMessage({ type: 'close' });
        const timeout = timeoutMs === undefined ? undefined : setTimeout(() => worker.terminate(), timeoutMs);
        await exited;
        clearTimeout(timeout);
        settle?.reject(new Error('The docs worker stopped before it loaded the config'));
      },
    };
    workers.add(handle);
    void exited.then(() => workers.delete(handle));

    worker.on('message', (message: DaffDocsWorkerMessage) => {
      switch (message.type) {
        case 'config':
          settle?.resolve({ config: message.config, files: message.files });
          break;
        case 'build':
          events.onBuild(message.result);
          break;
        case 'error':
          if (message.config) {
            settle?.reject(new ConfigError(message.message, message.files ?? []));
          } else {
            events.onError(message.message, 'build');
          }
          break;
        case 'log':
          // eslint-disable-next-line no-console
          console[message.level](message.text);
          break;
      }
    });
    const failed = (error: Error) => {
      settle?.reject(error);
      // the error of a worker that never loaded its config is reported by the caller of `loaded`
      if (handle === active) {
        events.onError(error.message, 'build');
      }
    };
    worker.on('error', (error) => {
      stopped = true;
      failed(error);
    });
    worker.once('exit', (code) => {
      if (!stopped) {
        failed(new Error(`The docs worker stopped with exit code ${code}`));
      }
    });
    return handle;
  };

  // the files of the config, once the first worker loaded it or failed to
  let configFiles: Array<string> = [];
  let fileWatcher: Promise<DaffDocsFileWatcher | undefined> | undefined;
  const watchConfigFiles = (files: Array<string>) => {
    configFiles = files;
    void fileWatcher?.then((watcher) => watcher?.set(files));
  };

  /**
   * Makes a worker whose config loaded the one that builds the docs, and stops the one that did.
   */
  const activate = async (worker: DocsWorker, served: DaffDocsServedConfig): Promise<void> => {
    const previous = active;
    active = worker;
    activeConfig = served;
    // the new worker writes the docs once the old one stopped writing them
    await previous?.stop();
    if (!closed) {
      worker.start(isServed);
    }
  };

  /**
   * Loads the config in a new worker, and starts it if it loaded and its `outDir` did not change.
   */
  const reloadOnce = async (): Promise<void> => {
    onReload();
    const next = spawn();
    let loaded: LoadedConfig;
    try {
      loaded = await next.loaded;
    } catch (error) {
      if (closed) {
        return;
      }
      events.onError(daffDocsErrorMessage(error), 'config');
      notice('warn', activeConfig ? 'The docs keep the last config that loaded until it loads again.' : 'The docs start once the config loads.');
      // watch the files that the failed load read too, so that a fix to a module that it newly imports reloads it
      watchConfigFiles(Array.from(new Set([...configFiles, ...error instanceof ConfigError ? error.files : []])));
      await next.stop();
      return;
    }
    watchConfigFiles(loaded.files);
    if (closed) {
      await next.stop();
      return;
    }
    if (activeConfig && loaded.config.outDir !== activeConfig.outDir) {
      notice('warn', `The outDir of the docs config changed from ${relative(activeConfig.outDir)} to ${relative(loaded.config.outDir)}. Restart to serve the docs from there.`);
      await next.stop();
      return;
    }
    await activate(next, loaded.config);
  };

  let reloading: Promise<void> | undefined;
  let again = false;
  const reload = async (): Promise<void> => {
    if (closed) {
      return;
    }
    if (reloading) {
      // a change during a reload loads the config once more after it
      again = true;
      return reloading;
    }
    reloading = (async () => {
      do {
        again = false;
        await reloadOnce();
      } while (again && !closed);
    })().finally(() => {
      reloading = undefined;
    });
    return reloading;
  };

  /**
   * Starts to watch the files of the config, once the first worker loaded it or failed to.
   */
  const watchConfig = () => {
    if (closed) {
      return;
    }
    fileWatcher = daffDocsWatchFiles(configFiles, () => void reload(), { onError: (error) => events.onError(daffDocsErrorMessage(error), 'config') })
      .catch((error) => {
        events.onError(daffDocsErrorMessage(error), 'config');
        return undefined;
      });
  };

  const first = spawn();
  const config = first.loaded.then(
    async (loaded) => {
      watchConfigFiles(loaded.files);
      watchConfig();
      await activate(first, loaded.config);
      return loaded.config;
    },
    (error: Error) => {
      events.onError(error.message, 'config');
      watchConfigFiles(error instanceof ConfigError ? error.files : []);
      watchConfig();
      throw error;
    },
  );
  // the config is also reported as an error, so a dev server that does not wait for it needs no handler
  config.catch(() => undefined);

  return {
    config,
    served: () => {
      isServed = true;
      active?.served();
    },
    close: async () => {
      closed = true;
      await (await fileWatcher)?.close();
      await Promise.all(Array.from(workers, (worker) => worker.stop(CLOSE_TIMEOUT_MS)));
    },
  };
};
