import { DaffState } from './state.enum';

/**
 * Returns whether the state is one that represents an operation in progress.
 * Takes a member of {@link DaffState} or its string value, such as `'Resolving'`.
 */
export function daffStateIsLoading(daffState: `${DaffState}`): boolean {
  return daffStateIsMutating(daffState) || daffState === DaffState.Resolving;
}

/**
 * Returns whether the state is one that represents a mutable operation in progress.
 * Takes a member of {@link DaffState} or its string value, such as `'Updating'`.
 */
export function daffStateIsMutating(daffState: `${DaffState}`): boolean {
  return daffState === DaffState.Adding
    || daffState === DaffState.Updating
    || daffState === DaffState.Deleting;
}
