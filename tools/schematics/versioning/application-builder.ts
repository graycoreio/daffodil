import type { ApplicationBuilderOptions } from '@angular/build';
import {
  type Builder,
  type BuilderContext,
  type BuilderOutput,
  createBuilder,
} from '@angular-devkit/architect';
import { json } from '@angular-devkit/core';
import {
  from,
  Observable,
} from 'rxjs';
import { switchMap } from 'rxjs/operators';

import type { DaffVersioningProject } from './project.type.ts';
import {
  daffVersioningApplyConditions,
  daffVersioningResolveConditions,
} from './resolve-conditions.ts';
import { daffVersioningCheckProjectTsConfig } from './tsconfig-conditions.ts';

interface Options extends DaffVersioningProject, ApplicationBuilderOptions {}

/**
 * A builder which wraps `@angular/build:application` and enables the automatic managing of the
 * build conditions needed to support the driver auto versioning feature.
 *
 * See {@link DaffVersioningProject} for configuration options.
 */
const builder: Builder<any> = createBuilder((options: Options, context: BuilderContext): Observable<BuilderOutput> => {
  const b = daffVersioningResolveConditions(options, context).then(async (conditions) => {
    context.logger.debug(`Running application builder with the following conditions: ${conditions}`);
    if (context.target?.project) {
      await daffVersioningCheckProjectTsConfig(context, context.target.project, options.tsConfig, conditions);
    }
    return context.scheduleBuilder('@angular/build:application', daffVersioningApplyConditions(options, conditions) as unknown as json.JsonObject, {
      target: context.target,
    });
  });

  return from(b).pipe(
    switchMap((run) => run.output),
  );
});

export default builder;
