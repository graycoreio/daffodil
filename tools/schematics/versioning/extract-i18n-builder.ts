import {
  type ExtractI18nBuilderOptions,
  executeExtractI18nBuilder,
} from '@angular/build';
import {
  type Builder,
  type BuilderContext,
  type BuilderOutput,
  createBuilder,
  targetFromTargetString,
} from '@angular-devkit/architect';
import { json } from '@angular-devkit/core';

import {
  DAFF_APPLICATION_BUILDER,
  daffVersioningCreateBuildTargetContext,
} from './build-target-context.ts';
import type { DaffVersioningProject } from './project.type.ts';
import {
  daffVersioningApplyConditions,
  daffVersioningResolveConditions,
} from './resolve-conditions.ts';

/**
 * A builder which wraps `@angular/build:extract-i18n` and enables the automatic managing of the
 * build conditions needed to support the driver auto versioning feature.
 *
 * Like the dev server, `@angular/build:extract-i18n` builds the application from the build target's options
 * instead of running its builder, so a `@daffodil/commerce:application` build target would be built without driver conditions.
 *
 * The `buildTarget` should use the `@daffodil/commerce:application` builder;
 * driver versions are read from that target's options.
 * See {@link DaffVersioningProject} for configuration options.
 */
const builder: Builder<any> = createBuilder(async (options: ExtractI18nBuilderOptions, context: BuilderContext): Promise<BuilderOutput> => {
  const project = context.target?.project;
  if (!project) {
    context.logger.error(`The "extract-i18n" builder requires a target to be specified.`);
    return { success: false };
  }

  const buildTarget = targetFromTargetString(options.buildTarget ?? ':', project, 'build');
  if (await context.getBuilderNameForTarget(buildTarget) !== DAFF_APPLICATION_BUILDER) {
    context.logger.warn(`The build target does not use ${DAFF_APPLICATION_BUILDER}; driver conditions will not be applied.`);
    return executeExtractI18nBuilder(options, context);
  }

  const buildOptions = (await context.getTargetOptions(buildTarget)) as unknown as DaffVersioningProject & json.JsonObject;
  const conditions = await daffVersioningResolveConditions(buildOptions, context);
  context.logger.debug(`Extracting messages with the following conditions: ${conditions}`);

  // Extraction always builds without optimization, so Angular's default conditions are the development ones.
  return executeExtractI18nBuilder(
    options,
    daffVersioningCreateBuildTargetContext(
      context,
      buildTarget,
      daffVersioningApplyConditions({ ...buildOptions, optimization: false }, conditions) as unknown as json.JsonObject,
    ),
  );
});

export default builder;
