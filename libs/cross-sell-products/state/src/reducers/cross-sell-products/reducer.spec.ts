import { DaffCart } from '@daffodil/cart';
import {
  DaffCartItemAddSuccess,
  DaffCartRetrievalActionInjection,
  DaffCartActionTypes,
  DaffResolveCartSuccess,
} from '@daffodil/cart/state';
import { DaffProductTypeEnum } from '@daffodil/product';

import {
  daffCrossSellProductsInitialState,
  daffCrossSellProductsReducerFactory,
} from './reducer';

describe('@daffodil/cross-sell-products/state | daffCrossSellProductsReducerFactory', () => {
  const retrievalActions: DaffCartRetrievalActionInjection[] = [
    { type: DaffCartActionTypes.ResolveCartSuccessAction },
  ];

  it('should start with no cross-sell product IDs', () => {
    const result = daffCrossSellProductsReducerFactory(retrievalActions)(undefined, { type: 'unknown' });

    expect(result).toEqual({ crossSellProductIds: []});
  });

  it('should store the IDs of the cross-sell products of a retrieved cart', () => {
    const cart = <DaffCart>{
      id: 'cart',
      crossSells: [
        { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
        { id: 'b', type: DaffProductTypeEnum.Simple, url: '/b', name: 'B', thumbnail: null },
      ],
    };

    const result = daffCrossSellProductsReducerFactory(retrievalActions)(daffCrossSellProductsInitialState, new DaffResolveCartSuccess(cart));

    expect(result).toEqual({ crossSellProductIds: ['a', 'b']});
  });

  it('should replace the IDs when a retrieved cart has no cross-sell products', () => {
    const cart = <DaffCart>{
      id: 'cart',
      crossSells: [],
    };

    const result = daffCrossSellProductsReducerFactory(retrievalActions)({ crossSellProductIds: ['a']}, new DaffResolveCartSuccess(cart));

    expect(result).toEqual({ crossSellProductIds: []});
  });

  it('should keep the IDs when a retrieved cart has no cross-sell field', () => {
    const state = { crossSellProductIds: ['a']};

    const result = daffCrossSellProductsReducerFactory(retrievalActions)(state, new DaffResolveCartSuccess(<DaffCart>{ id: 'cart' }));

    expect(result).toBe(state);
  });

  it('should keep the IDs for an action that is not a retrieval action', () => {
    const state = { crossSellProductIds: ['a']};
    const cart = <DaffCart>{
      id: 'cart',
      crossSells: [
        { id: 'b', type: DaffProductTypeEnum.Simple, url: '/b', name: 'B', thumbnail: null },
      ],
    };

    const result = daffCrossSellProductsReducerFactory(retrievalActions)(state, new DaffCartItemAddSuccess(cart, 'item'));

    expect(result).toBe(state);
  });
});
