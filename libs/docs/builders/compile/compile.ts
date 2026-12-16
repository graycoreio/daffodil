import type {
  BuilderContext,
  BuilderOutput,
} from '@angular-devkit/architect';
import {
  from,
  Observable,
} from 'rxjs';

import { daffDocsLogBuild } from '@daffodil/docs-compiler';

import type { DaffDocsCompileBuilderOptions } from './schema.ts';
import {
  type DaffDocsStartDocs,
  daffDocsStartDocsWorker,
  type DaffDocsThread,
} from '../dev-server/docs-thread.ts';
import { daffDocsBuilderCompile } from '../shared/compile.ts';
import {
  daffDocsBuilderConfigLocation,
  daffDocsBuilderLoadConfig,
  daffDocsErrorMessage,
} from '../shared/load-config.ts';
import { daffDocsStatusLine } from '../shared/status-line.ts';

/**
 * Compiles the docs once, then renders the Open Graph images if the config has `openGraph`.
 */
const compileOnce = async (options: DaffDocsCompileBuilderOptions, context: BuilderContext): Promise<BuilderOutput> => {
  try {
    await daffDocsBuilderCompile(await daffDocsBuilderLoadConfig(options.config, options.outDir, context), options.skipOgImages, options.force);
    return { success: true };
  } catch (error) {
    context.logger.error(daffDocsErrorMessage(error));
    return { success: false };
  }
};

/**
 * Compiles the docs, then compiles them again whenever a source file changes, until the builder stops.
 * Emits after every build. A build that fails is reported and watching continues.
 * The docs are compiled in a worker, which is replaced when the config or a module that it imports changes,
 * see `daffDocsStartDocsWorker`. A config that fails to load is reported, and the builder waits for a fix.
 * While the config reloads, a status line says so, see `daffDocsStatusLine`.
 */
const compileAndWatch = (options: DaffDocsCompileBuilderOptions, context: BuilderContext, startDocs: DaffDocsStartDocs): Observable<BuilderOutput> =>
  new Observable<BuilderOutput>((subscriber) => {
    let stopped = false;
    let docs: DaffDocsThread | undefined;
    const status = daffDocsStatusLine();

    daffDocsBuilderConfigLocation(options.config, context)
      .then((location) => {
        if (stopped) {
          return;
        }
        docs = startDocs(location, {
          onReload: () => status.start('Reloading docs'),
          onBuild: (result) => {
            daffDocsLogBuild(result);
            subscriber.next({ success: true });
          },
          onError: (message) => {
            context.logger.error(message);
            subscriber.next({ success: false });
          },
          onNotice: (level, message) => context.logger[level](message),
        }, { outDir: options.outDir, force: options.force, waitForServed: false });
      })
      .catch((error) => {
        context.logger.error(daffDocsErrorMessage(error));
        subscriber.next({ success: false });
        subscriber.complete();
      });

    return () => {
      stopped = true;
      status.stop();
      void docs?.close();
    };
  });

/**
 * Compiles the docs of a docs config, like `daff-docs-compiler build`, or with `watch`, like `daff-docs-compiler watch`.
 * With `watch`, it also loads the config again when it changes, which the command does not.
 *
 * @param startDocs compiles and watches the docs in watch mode. Tests replace it.
 */
export const daffDocsCompileBuilder = (
  options: DaffDocsCompileBuilderOptions,
  context: BuilderContext,
  startDocs: DaffDocsStartDocs = daffDocsStartDocsWorker,
): Observable<BuilderOutput> =>
  options.watch ? compileAndWatch(options, context, startDocs) : from(compileOnce(options, context));
