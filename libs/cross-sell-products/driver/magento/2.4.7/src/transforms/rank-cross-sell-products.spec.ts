import { DaffProductTypeEnum } from '@daffodil/product';

import { daffMagentoRankCrossSellProducts } from './rank-cross-sell-products';

describe('@daffodil/cross-sell-products/driver/magento | daffMagentoRankCrossSellProducts', () => {
  it('should return an empty list for no cross-sell products', () => {
    expect(daffMagentoRankCrossSellProducts([])).toEqual([]);
  });

  it('should return a product that several items share once', () => {
    const result = daffMagentoRankCrossSellProducts([
      { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
      { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
    ]);

    expect(result).toEqual([
      { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
    ]);
  });

  it('should put the products that the most items share first', () => {
    const result = daffMagentoRankCrossSellProducts([
      { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
      { id: 'b', type: DaffProductTypeEnum.Simple, url: '/b', name: 'B', thumbnail: null },
      { id: 'c', type: DaffProductTypeEnum.Simple, url: '/c', name: 'C', thumbnail: null },
      { id: 'c', type: DaffProductTypeEnum.Simple, url: '/c', name: 'C', thumbnail: null },
      { id: 'b', type: DaffProductTypeEnum.Simple, url: '/b', name: 'B', thumbnail: null },
      { id: 'c', type: DaffProductTypeEnum.Simple, url: '/c', name: 'C', thumbnail: null },
    ]);

    expect(result.map(({ id }) => id)).toEqual(['c', 'b', 'a']);
  });

  it('should keep the order of products that the same number of items share', () => {
    const result = daffMagentoRankCrossSellProducts([
      { id: 'b', type: DaffProductTypeEnum.Simple, url: '/b', name: 'B', thumbnail: null },
      { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
    ]);

    expect(result.map(({ id }) => id)).toEqual(['b', 'a']);
  });
});
