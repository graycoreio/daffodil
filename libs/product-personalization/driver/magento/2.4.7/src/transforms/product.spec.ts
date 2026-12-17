import { DaffProduct } from '@daffodil/product';
import { DaffPersonalizationOptionType } from '@daffodil/product-personalization';
import { MagentoPersonalizableProduct } from '@daffodil/product-personalization/driver/magento/2.4.7';

import { magentoProductPersonalizationProductTransform } from './product';

describe('@daffodil/product-personalization/driver/magento | magentoProductPersonalizationProductTransform', () => {
  let daffProduct: DaffProduct;
  let magentoProduct: MagentoPersonalizableProduct;
  const option = (typename: string, sortOrder: number) => ({ __typename: typename, uid: typename, title: typename, required: false, sort_order: sortOrder });

  beforeEach(() => {
    daffProduct = <DaffProduct>{ id: 'sku', name: 'name' };
    magentoProduct = <MagentoPersonalizableProduct>{
      options: [option('Second', 2), option('Unknown', 0), option('First', 1)],
    };
    spyOn(console, 'warn');
  });

  it('should transform the options with a registered transform and sort them', () => {
    const result = magentoProductPersonalizationProductTransform([
      { typename: 'First', transform: (o) => ({ id: o.uid, type: DaffPersonalizationOptionType.Text, label: o.title, required: false, sortOrder: o.sort_order }) },
      { typename: 'Second', transform: (o) => ({ id: o.uid, type: DaffPersonalizationOptionType.Text, label: o.title, required: false, sortOrder: o.sort_order }) },
    ])(daffProduct, magentoProduct);

    expect(result.name).toEqual('name');
    expect(result.personalization.map(({ id }) => id)).toEqual(['First', 'Second']);
  });

  it('should let a later transform for the same typename win', () => {
    const result = magentoProductPersonalizationProductTransform([
      { typename: 'First', transform: (o) => ({ id: 'early', type: 'x', label: '', required: false, sortOrder: 0 }) },
      { typename: 'First', transform: (o) => ({ id: 'late', type: 'x', label: '', required: false, sortOrder: 0 }) },
    ])(daffProduct, magentoProduct);

    expect(result.personalization.map(({ id }) => id)).toEqual(['late']);
  });

  it('should set an empty list when the product has no options', () => {
    expect(magentoProductPersonalizationProductTransform([])(daffProduct, <MagentoPersonalizableProduct>{}).personalization).toEqual([]);
  });
});
