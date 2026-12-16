import { format } from 'node:util';
import {
  type MessagePort,
  parentPort,
  workerData,
} from 'node:worker_threads';

import {
  type DaffDocsBuildResult,
  daffDocsConfigFiles,
  daffDocsCreateCompiler,
  type DaffDocsWatcher,
} from '@daffodil/docs-compiler';

import type {
  DaffDocsWorkerData,
  DaffDocsWorkerMessage,
} from './docs-thread.ts';
import {
  daffDocsBuilderLoadConfigAt,
  daffDocsErrorMessage,
} from '../shared/load-config.ts';

/**
 * The worker that compiles and watches the docs, see `daffDocsStartDocsWorker`.
 * It loads the config and reports its folders and files, waits to be told to start,
 * and then reports every build until it is asked to close.
 * A worker that loads a config that is never started is closed without building.
 */
const port = parentPort as MessagePort;
const post = (message: DaffDocsWorkerMessage) => port.postMessage(message);

// what the compiler prints goes to the thread that started the worker, in order with the builds
(['log', 'info', 'warn', 'error', 'debug'] as const).forEach((level) => {
  // eslint-disable-next-line no-console
  console[level] = (...args: Array<unknown>) => post({ type: 'log', level, text: format(...args) });
});

/**
 * The result of a build without its graph and files, which are big and which the dev server does not use.
 */
const summary = (result: DaffDocsBuildResult): DaffDocsBuildResult => ({
  graph: { records: []},
  files: [],
  written: result.written,
  removed: result.removed,
  warnings: result.warnings,
  upToDate: result.upToDate,
  stats: result.stats,
});

let watcher: Promise<DaffDocsWatcher | undefined> = Promise.resolve(undefined);
let closing = false;
let served: () => void = () => undefined;
const watchAfter = new Promise<void>((resolve) => {
  served = resolve;
});
let start: () => void = () => undefined;
const started = new Promise<void>((resolve) => {
  start = resolve;
});

port.on('message', (message: { type: string }) => {
  if (message.type === 'start') {
    start();
  }
  if (message.type === 'served') {
    served();
  }
  if (message.type === 'close') {
    closing = true;
    served();
    start();
    watcher
      .then((running) => running?.close())
      .finally(() => process.exit(0));
  }
});

const { location, outDir, force, waitForServed } = workerData as DaffDocsWorkerData;
watcher = daffDocsBuilderLoadConfigAt(location, outDir)
  .then(async ({ config }) => {
    post({ type: 'config', config: { outDir: config.outDir, routesFile: config.routesFile }, files: daffDocsConfigFiles(config) });
    await started;
    return closing ? undefined : daffDocsCreateCompiler(config, { force }).watch({
      onBuild: (result) => post({ type: 'build', result: summary(result) }),
      onError: (error) => post({ type: 'error', message: daffDocsErrorMessage(error) }),
      watchAfter: waitForServed ? watchAfter : undefined,
    });
  }, (error) => {
    post({ type: 'error', message: daffDocsErrorMessage(error), config: true, files: daffDocsConfigFiles(error) });
    return undefined;
  })
  .catch((error) => {
    post({ type: 'error', message: daffDocsErrorMessage(error) });
    return undefined;
  });
