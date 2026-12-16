import {
  type ApplicationBuilderOptions,
  buildApplication,
} from '@angular/build';
import type {
  BuilderContext,
  BuilderOutput,
} from '@angular-devkit/architect';

import { daffDocsApplicationOptions } from './options.ts';
import type { DaffDocsApplicationBuilderOptions } from './schema.ts';
import { daffDocsBuilderCompile } from '../shared/compile.ts';
import {
  type DaffDocsBuilderConfig,
  daffDocsBuilderLoadConfig,
  daffDocsErrorMessage,
} from '../shared/load-config.ts';

/**
 * Builds an app, like `buildApplication` of `@angular/build`.
 */
export type DaffDocsBuildApplication = (options: ApplicationBuilderOptions, context: BuilderContext) => AsyncIterable<BuilderOutput>;

/**
 * Compiles the docs and renders their Open Graph images, then builds the app with `@angular/build:application`.
 *
 * The `outDir` of the docs config is copied to the assets of the app.
 * When the app is prerendered without `outputMode`, the routes file of the docs is added to the prerendered routes.
 * A docs build that fails fails the builder, and the app is not built.
 *
 * @param build builds the app. Tests replace it.
 */
export async function* daffDocsApplicationBuilder(
  options: DaffDocsApplicationBuilderOptions,
  context: BuilderContext,
  build: DaffDocsBuildApplication = buildApplication,
): AsyncIterable<BuilderOutput> {
  let loaded: DaffDocsBuilderConfig;
  try {
    loaded = await daffDocsBuilderLoadConfig(options.docsConfig, undefined, context);
    await daffDocsBuilderCompile(loaded);
  } catch (error) {
    context.logger.error(daffDocsErrorMessage(error));
    yield { success: false };
    return;
  }

  yield* build(daffDocsApplicationOptions(options, loaded.config, context.workspaceRoot), context);
}
