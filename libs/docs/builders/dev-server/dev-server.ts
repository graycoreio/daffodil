import {
  type DevServerBuilderOptions,
  type DevServerBuilderOutput,
  executeDevServerBuilder,
} from '@angular/build';
import {
  type BuilderContext,
  targetFromTargetString,
} from '@angular-devkit/architect';
import * as fs from 'node:fs';
import * as path from 'node:path';

import {
  DAFF_DOCS_MANIFEST_FILE,
  daffDocsLogBuild,
} from '@daffodil/docs-compiler';

import {
  type DaffDocsServedConfig,
  type DaffDocsStartDocs,
  daffDocsStartDocsWorker,
} from './docs-thread.ts';
import type { DaffDocsDevServerBuilderOptions } from './schema.ts';
import {
  DAFF_DOCS_APPLICATION_BUILDER,
  daffDocsApplicationOptions,
} from '../application/options.ts';
import type { DaffDocsApplicationBuilderOptions } from '../application/schema.ts';
import { daffDocsBuilderConfigLocation } from '../shared/load-config.ts';
import { daffDocsStatusLine } from '../shared/status-line.ts';

/**
 * Starts a dev server, like `executeDevServerBuilder` of `@angular/build`.
 */
export type DaffDocsStartDevServer = (options: DevServerBuilderOptions, context: BuilderContext) => AsyncIterable<DevServerBuilderOutput>;

/**
 * Returns a context whose build targets that use the `application` builder get the options that it would pass to
 * `@angular/build:application`: the dev server reads the options of its build target and builds the app itself,
 * without running the builder of the target.
 * The assets of the docs come from the docs config that the dev server watches, once it loaded.
 */
const applicationContext = (context: BuilderContext, config: Promise<DaffDocsServedConfig>): BuilderContext =>
  Object.create(context, {
    getTargetOptions: {
      value: async (target: Parameters<BuilderContext['getTargetOptions']>[0]) => {
        const options = await context.getTargetOptions(target);
        return await context.getBuilderNameForTarget(target) === DAFF_DOCS_APPLICATION_BUILDER
          ? daffDocsApplicationOptions(options as unknown as DaffDocsApplicationBuilderOptions, { ...await config, collections: []}, context.workspaceRoot)
          : options;
      },
    },
  });

/**
 * Compiles the docs, watches their sources, and runs the Angular dev server, in one process.
 *
 * The docs are compiled and watched in a worker thread, so the dev server starts at once, without waiting for them.
 * If the docs are up to date, the first docs build is skipped. If not, the dev server reloads the page when the docs
 * are written, like after any change to the docs. Only docs that were never built, with no manifest in their `outDir`,
 * hold up the build of the app until the first docs build ends, since an app can import the docs.
 * The docs start to watch their sources once the app is served.
 * A docs build that fails is logged and the dev server keeps running.
 * When the docs config or a module that it imports changes, the docs reload the config and build again,
 * and a config that fails to load is logged while the docs of the last one stay. See `daffDocsStartDocsWorker`.
 * While the config reloads, a status line says so, see `daffDocsStatusLine`.
 * The worker stops when the builder stops.
 *
 * When the build target uses the `application` builder, the dev server builds the app with the docs as assets,
 * as that builder does, but the docs are compiled once, by the worker of the dev server.
 * Without `docsConfig`, the dev server then uses the `docsConfig` of the build target.
 *
 * @param startDevServer starts the Angular dev server. Tests replace it.
 * @param startDocs compiles and watches the docs. Tests replace it.
 */
export async function* daffDocsDevServerBuilder(
  options: DaffDocsDevServerBuilderOptions,
  context: BuilderContext,
  startDevServer: DaffDocsStartDevServer = executeDevServerBuilder,
  startDocs: DaffDocsStartDocs = daffDocsStartDocsWorker,
): AsyncIterable<DevServerBuilderOutput> {
  const { docsConfig, ...devServerOptions } = options;
  // the build target that the Angular dev server builds, with the same default
  const buildTarget = targetFromTargetString(devServerOptions.buildTarget ?? '::development', context.target?.project, 'build');
  const usesApplication = await context.getBuilderNameForTarget(buildTarget) === DAFF_DOCS_APPLICATION_BUILDER;
  const buildDocsConfig = usesApplication ? (await context.getTargetOptions(buildTarget))['docsConfig'] : undefined;
  const location = await daffDocsBuilderConfigLocation(docsConfig ?? (typeof buildDocsConfig === 'string' ? buildDocsConfig : undefined), context);
  let firstBuilt: () => void = () => undefined;
  const firstBuild = new Promise<void>((resolve) => {
    firstBuilt = resolve;
  });
  const status = daffDocsStatusLine();
  const docs = startDocs(location, {
    onReload: () => status.start('Reloading docs'),
    onBuild: (result) => {
      daffDocsLogBuild(result);
      firstBuilt();
    },
    onError: (message, kind) => {
      context.logger.error(kind === 'config' ? `Docs config failed to load: ${message}` : `Docs build failed: ${message}`);
      firstBuilt();
    },
    onNotice: (level, message) => context.logger[level](message),
  });
  const config = docs.config.then(async (served) => {
    // an app can import the docs, and the dev server does not build it again when files it could not find appear,
    // so the app waits for docs that were never built
    if (!fs.existsSync(path.join(served.outDir, DAFF_DOCS_MANIFEST_FILE))) {
      await firstBuild;
    }
    // the dev server only watches a folder of assets that exists when it starts
    fs.mkdirSync(served.outDir, { recursive: true });
    return served;
  });
  // a config that can't be loaded is reported by the docs, and fails the dev server only if it waits for the config
  config.catch(() => undefined);

  let closing: Promise<void> | undefined;
  const close = () => {
    status.stop();
    return closing ??= docs.close();
  };
  // the dev server can stop while it waits for its next output, before the finally block runs
  context.addTeardown(close);

  try {
    for await (const output of startDevServer(devServerOptions, usesApplication ? applicationContext(context, config) : context)) {
      docs.served();
      yield output;
    }
  } finally {
    await close();
  }
}
