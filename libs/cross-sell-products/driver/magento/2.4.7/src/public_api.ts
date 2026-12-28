// loads the `crossSells` field that `@daffodil/cross-sell-products` adds to `DaffCart`
// eslint-disable-next-line import/no-unassigned-import
import '@daffodil/cross-sell-products';

export { magentoCrossSellProductsFragment } from './queries/fragments/cross-sell-products';
export { provideMagentoCrossSellProductsDriver } from './provider';
