import { DaffProductReducersState } from '@daffodil/product/state';
import { DaffPersonalizableProduct } from '@daffodil/product-personalization';

/**
 * Keeps a product's stored personalization options when an incoming copy of the product has none,
 * so that loading a product preview does not erase the options loaded with the full product.
 */
export function daffProductPersonalizationEnsureOptions<T extends DaffPersonalizableProduct = DaffPersonalizableProduct>(
  state: DaffProductReducersState<T> | undefined,
  products: Array<T>,
): Array<T> {
  return products.map((product) =>
    !product.personalization?.length && state?.products.entities[product.id]?.personalization?.length
      ? {
        ...product,
        personalization: state.products.entities[product.id].personalization,
      }
      : product,
  );
}
