import { createRequire } from 'node:module';
import { join } from 'node:path';

import {
  parseSemanticVersion,
  semanticCompareVersions,
} from './semantic/public_api.ts';

// TODO: consider `keepDefaultConditions` instead once the minimum supported @angular/build has it
// (https://github.com/angular/angular-cli/issues/34838).
/**
 * Returns the conditions that `@angular/build:application` adds when its `conditions` option is not set:
 * `module`, and `production` or `development` depending on whether scripts are optimized.
 *
 * Angular drops these as soon as `conditions` is set, so they have to be added back alongside the driver conditions.
 * Scripts optimization follows Angular's rules: `optimization` defaults to `true`,
 * and an object enables scripts optimization only when its `scripts` property is truthy.
 */
export const daffVersioningAngularDefaultConditions = (optimization: unknown): Array<string> => {
  const scripts = optimization === undefined
    ? true
    : typeof optimization === 'object' && optimization !== null
      ? !!(optimization as { scripts?: unknown }).scripts
      : !!optimization;
  return ['module', scripts ? 'production' : 'development'];
};

/**
 * Whether a version of `@angular/build` applies the `conditions` of the build target everywhere it resolves packages:
 * the dev server's dependency prebundling, Vitest and the `karma` runner of `@angular/build:unit-test`.
 * Earlier versions only apply them to the build itself, so those tools resolve the default exports of packages
 * instead of the conditional driver versions (https://github.com/angular/angular-cli/issues/34834,
 * https://github.com/angular/angular-cli/issues/34835, https://github.com/angular/angular-cli/issues/34836),
 * which `@angular/build` 22.3.2 fixed.
 */
export const daffVersioningAngularAppliesConditions = (angularBuildVersion: string): boolean => {
  const version = parseSemanticVersion(angularBuildVersion);
  return !!version && semanticCompareVersions(version, { major: 22, minor: 3, patch: 2 }) >= 0;
};

/**
 * Returns the version of the installed `@angular/build`, resolved from the directory that the builder runs in.
 *
 * There is no `require` to call where this file is loaded as an ES module, which is how Nx loads it from its source in this repository.
 */
export const daffVersioningAngularBuildVersion = (): string =>
  createRequire(join(process.cwd(), 'package.json'))('@angular/build/package.json').version;
