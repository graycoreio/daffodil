import { DaffProduct } from '@daffodil/product';

/**
 * Removes the duplicates from the cross-sell products of the items of a cart and puts the products that the most items share first.
 * Products that the same number of items share keep the order that they are passed in.
 *
 * @param crossSells the cross-sell products of every item of the cart, with a product once for each item that has it.
 */
export function daffMagentoRankCrossSellProducts(crossSells: DaffProduct[]): DaffProduct[] {
  const counts = new Map<DaffProduct['id'], { product: DaffProduct; count: number }>();

  crossSells.forEach((product) => {
    const entry = counts.get(product.id);
    if (entry) {
      entry.count++;
    } else {
      counts.set(product.id, { product, count: 1 });
    }
  });

  return [...counts.values()]
    .sort((a, b) => b.count - a.count)
    .map(({ product }) => product);
}
