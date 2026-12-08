import {
  EnvironmentProviders,
  Provider,
} from '@angular/core';

import { DaffProviderFeature } from './feature.type';

/**
 * Creates a {@link DaffProviderFeature} for the provider function identified by `target`.
 */
export const daffMakeProviderFeature = <TTarget extends string>(
  target: TTarget,
  providers: Array<Provider | EnvironmentProviders>,
): DaffProviderFeature<TTarget> => ({
  ɵtarget: target,
  ɵproviders: providers,
});

/**
 * Flattens a list of {@link DaffProviderFeature}s into the providers they contribute.
 */
export const daffProviderFeatureProviders = (
  features: ReadonlyArray<DaffProviderFeature>,
): Array<Provider | EnvironmentProviders> => features.flatMap(({ ɵproviders }) => ɵproviders);

/**
 * Whether `value` is a {@link DaffProviderFeature}.
 *
 * Use it in a provider function that takes an optional config before its features,
 * to tell a feature passed in the config's place apart from a config.
 *
 * @example Accepting an optional config before features
 * ```ts
 * export function provideMyState(...features: Array<MyStateFeature>): EnvironmentProviders;
 * export function provideMyState(config: MyStateConfig, ...features: Array<MyStateFeature>): EnvironmentProviders;
 * export function provideMyState(...args: Array<MyStateConfig | MyStateFeature>): EnvironmentProviders {
 *   const [config, features] = daffIsProviderFeature(args[0])
 *     ? [undefined, <Array<MyStateFeature>>args]
 *     : [<MyStateConfig>args[0], <Array<MyStateFeature>>args.slice(1)];
 *   // ...
 * }
 * ```
 */
export const daffIsProviderFeature = (value: unknown): value is DaffProviderFeature =>
  !!value && typeof value === 'object' && 'ɵtarget' in value && 'ɵproviders' in value;

/**
 * Splits the arguments of a provider function that takes an optional config before its features.
 * See {@link daffIsProviderFeature}.
 */
export const daffSplitConfigAndFeatures = <TConfig, TFeature extends DaffProviderFeature>(
  args: ReadonlyArray<TConfig | TFeature>,
): [TConfig | undefined, Array<TFeature>] =>
  daffIsProviderFeature(args[0])
    ? [undefined, <Array<TFeature>>[...args]]
    : [<TConfig>args[0], <Array<TFeature>>args.slice(1)];
