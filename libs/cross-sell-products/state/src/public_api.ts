// types the `crossSells` field of `DaffCart` for this entry point's own code
// it is not in the built declarations, so that only a driver adds the field to an app's `DaffCart`
// eslint-disable-next-line import/no-unassigned-import
import type {} from '@daffodil/cross-sell-products';

export * from './facades/public_api';
export * from './selectors/public_api';
