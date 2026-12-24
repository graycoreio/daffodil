import {
  UnitTestBuilderOptions,
  executeUnitTestBuilder,
} from '@angular/build';
import {
  Builder,
  BuilderContext,
  createBuilder,
  targetFromTargetString,
} from '@angular-devkit/architect';
import { json } from '@angular-devkit/core';

import {
  daffVersioningAngularAppliesConditions,
  daffVersioningAngularBuildVersion,
} from './angular-conditions';
import {
  DAFF_APPLICATION_BUILDER,
  daffVersioningCreateBuildTargetContext,
} from './build-target-context';
import { DaffVersioningProject } from './project.type';
import {
  daffVersioningApplyConditions,
  daffVersioningResolveConditions,
} from './resolve-conditions';
import { daffVersioningCheckProjectTsConfig } from './tsconfig-conditions';
import {
  daffVersioningFindVitestConfig,
  daffVersioningWriteVitestConfig,
} from './vitest-runner-config';

// TODO: remove the version checks once the minimum supported @angular/build is 22.3.2
/**
 * Returns an error message if the requested test runner cannot be used with driver auto versioning.
 *
 * The `vitest` runner (the default) is always supported. The `karma` runner requires `@angular/build` 22.3.2 or later;
 * earlier versions build the tests with a fixed set of options that does not include build conditions,
 * so auto versioned driver imports would resolve to their (empty) default entry points.
 */
export const daffVersioningValidateUnitTestRunner = (runner: string | undefined, angularBuildVersion: string = daffVersioningAngularBuildVersion()): string | null =>
  runner === undefined || runner === 'vitest' || daffVersioningAngularAppliesConditions(angularBuildVersion)
    ? null
    : `The "@daffodil/commerce:unit-test" builder only supports the "${runner}" runner with @angular/build 22.3.2 or later; found ${angularBuildVersion}. `
      + `Earlier versions do not pass build conditions to the test build of this runner, so auto versioned drivers cannot be resolved.`;

/**
 * A builder which wraps `@angular/build:unit-test` and enables the automatic managing of the
 * build conditions needed to support the driver auto versioning feature.
 *
 * The driver conditions are applied to the test build, from which `@angular/build` 22.3.2 and later
 * also apply them to the test runner. With earlier versions only the `vitest` runner is supported,
 * see {@link daffVersioningValidateUnitTestRunner}, and the conditions reach Vite's `resolve.conditions`,
 * which resolves packages when the tests run, through a generated `runnerConfig` that extends the configured one.
 *
 * The `buildTarget` should use the `@daffodil/commerce:application` builder;
 * driver versions are read from that target's options.
 * See {@link DaffVersioningProject} for configuration options.
 */
const builder: Builder<any> = createBuilder(async function* (options: UnitTestBuilderOptions, context: BuilderContext) {
  const runnerError = daffVersioningValidateUnitTestRunner(options.runner);
  if (runnerError) {
    context.logger.error(runnerError);
    return { success: false };
  }

  const project = context.target?.project;
  if (!project) {
    context.logger.error(`The "unit-test" builder requires a target to be specified.`);
    return { success: false };
  }

  const buildTarget = targetFromTargetString(options.buildTarget ?? '::development', project, 'build');
  if (await context.getBuilderNameForTarget(buildTarget) !== DAFF_APPLICATION_BUILDER) {
    context.logger.warn(`The build target does not use ${DAFF_APPLICATION_BUILDER}; driver conditions will not be applied.`);
    yield* executeUnitTestBuilder(options, context);
    return;
  }

  const buildOptions = <DaffVersioningProject & json.JsonObject><unknown>(await context.getTargetOptions(buildTarget));
  const conditions = await daffVersioningResolveConditions(buildOptions, context);
  context.logger.debug(`Running unit tests with the following conditions: ${conditions}`);
  await daffVersioningCheckProjectTsConfig(context, project, typeof buildOptions.tsConfig === 'string' ? buildOptions.tsConfig : undefined, conditions);

  const buildTargetContext = daffVersioningCreateBuildTargetContext(context, buildTarget, <json.JsonObject><unknown>daffVersioningApplyConditions(buildOptions, conditions));
  if (daffVersioningAngularAppliesConditions(daffVersioningAngularBuildVersion())) {
    yield* executeUnitTestBuilder(options, buildTargetContext);
    return;
  }

  const projectRoot = String((await context.getProjectMetadata(project)).root ?? '');
  const runnerConfig = daffVersioningWriteVitestConfig(
    context.workspaceRoot,
    project,
    conditions,
    daffVersioningFindVitestConfig(options.runnerConfig, context.workspaceRoot, projectRoot),
  );

  yield* executeUnitTestBuilder(
    {
      ...options,
      runnerConfig,
    },
    buildTargetContext,
  );
});

export default builder;
