import {
  DaffCommerceTsPluginConfig,
  daffCommerceTsPluginConditions,
} from '../ts-plugin/conditions';

/**
 * Options for {@link daffCommerceConditions}.
 */
export type DaffCommerceConditionsOptions = DaffCommerceTsPluginConfig;

/**
 * Computes the driver auto versioning conditions for the project at or above `dir`,
 * the same way the `@daffodil/commerce` builders do.
 *
 * Use it in tool configurations that no Daffodil builder controls, for example
 * Jest's `testEnvironmentOptions.customExportConditions` or Vite's `resolve.conditions`:
 *
 * ```js
 * const { daffCommerceConditions } = require('@daffodil/commerce/conditions');
 *
 * module.exports = {
 *   testEnvironmentOptions: {
 *     customExportConditions: [...daffCommerceConditions(__dirname), 'browser'],
 *   },
 * };
 * ```
 *
 * The drivers are read from the `build` target of the nearest project above `dir` that sets `drivers`,
 * unless `options` names a project or sets `drivers` itself.
 *
 * @param dir The directory to start looking for the project from. Defaults to the current working directory.
 * @param options Which project and target to read, or the drivers to use.
 */
export const daffCommerceConditions = (dir: string = process.cwd(), options: DaffCommerceConditionsOptions = {}): Array<string> =>
  daffCommerceTsPluginConditions(options, dir);
