import { DaffMerger } from './mergers/public_api';

/**
 * A strategy for merging objects of the same structure.
 * Each key can contain a merger function for handling collisions.
 * A merger only runs when both objects have the key, so it is typed for the key's value without `undefined`.
 */
export type DaffMergeStrategy<T extends Record<string, unknown> = Record<string, unknown>> = {
  [k in keyof T]?: DaffMerger<NonNullable<T[k]>>
};
