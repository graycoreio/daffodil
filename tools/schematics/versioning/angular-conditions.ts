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
      ? !!(<{ scripts?: unknown }>optimization).scripts
      : !!optimization;
  return ['module', scripts ? 'production' : 'development'];
};
