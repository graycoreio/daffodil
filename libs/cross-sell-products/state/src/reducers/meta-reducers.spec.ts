import { Action } from '@ngrx/store';

import {
  DaffCartActionTypes,
  DaffCartReducersState,
  DaffCartRetrievalActionInjection,
  DaffResolveCartSuccess,
} from '@daffodil/cart/state';
import { DaffCartWithCrossSellProducts } from '@daffodil/cross-sell-products';
import { DaffProductTypeEnum } from '@daffodil/product';
import {
  daffProductEntitiesAdapter,
  DaffProductReducersState,
} from '@daffodil/product/state';

import {
  daffCrossSellProductEntitiesMetaReducerFactory,
  daffCrossSellProductsCartMetaReducerFactory,
} from './meta-reducers';

describe('@daffodil/cross-sell-products/state | daffCrossSellProductEntitiesMetaReducerFactory', () => {
  const retrievalActions: DaffCartRetrievalActionInjection[] = [
    { type: DaffCartActionTypes.ResolveCartSuccessAction },
  ];

  it('should add the cross-sell products of a retrieved cart to the product entities', () => {
    const state = <DaffProductReducersState>{
      products: daffProductEntitiesAdapter().getInitialState(),
    };
    const cart = <DaffCartWithCrossSellProducts>{
      id: 'cart',
      crossSells: [
        { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
      ],
    };

    const result = daffCrossSellProductEntitiesMetaReducerFactory(retrievalActions)((s) => s)(state, new DaffResolveCartSuccess(cart));

    expect(result.products.entities['a']).toEqual({ id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null });
  });

  it('should pass the state on when the action is not a retrieval action', () => {
    const state = <DaffProductReducersState>{
      products: daffProductEntitiesAdapter().getInitialState(),
    };

    const result = daffCrossSellProductEntitiesMetaReducerFactory(retrievalActions)((s) => s)(state, { type: 'unknown' });

    expect(result).toBe(state);
  });
});

describe('@daffodil/cross-sell-products/state | daffCrossSellProductsCartMetaReducerFactory', () => {
  const retrievalActions: DaffCartRetrievalActionInjection[] = [
    { type: DaffCartActionTypes.ResolveCartSuccessAction },
  ];

  it('should remove the cross-sell products from the cart that the reducer gets', () => {
    const cart = <DaffCartWithCrossSellProducts>{
      id: 'cart',
      crossSells: [
        { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
      ],
    };
    let received: Action;

    daffCrossSellProductsCartMetaReducerFactory(retrievalActions)((s: DaffCartReducersState, a) => {
      received = a;
      return s;
    })(undefined, new DaffResolveCartSuccess(cart));

    expect((<DaffResolveCartSuccess>received).payload).toEqual(<DaffCartWithCrossSellProducts>{ id: 'cart' });
    expect(received.type).toEqual(DaffCartActionTypes.ResolveCartSuccessAction);
  });

  it('should not change the dispatched action', () => {
    const cart = <DaffCartWithCrossSellProducts>{
      id: 'cart',
      crossSells: [
        { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
      ],
    };
    const action = new DaffResolveCartSuccess(cart);

    daffCrossSellProductsCartMetaReducerFactory(retrievalActions)((s: DaffCartReducersState) => s)(undefined, action);

    expect((<DaffCartWithCrossSellProducts>action.payload).crossSells.length).toEqual(1);
  });

  it('should pass on an action that is not a retrieval action as it is', () => {
    const action = { type: 'unknown' };
    let received: Action;

    daffCrossSellProductsCartMetaReducerFactory(retrievalActions)((s: DaffCartReducersState, a) => {
      received = a;
      return s;
    })(undefined, action);

    expect(received).toBe(action);
  });
});
