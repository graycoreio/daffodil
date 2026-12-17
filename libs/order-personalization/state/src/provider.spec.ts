import { TestBed } from '@angular/core/testing';
import {
  combineReducers,
  provideStore,
  Store,
} from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import {
  DAFF_ORDER_STORE_FEATURE_KEY,
  DaffOrderLoadSuccess,
  daffOrderReducers,
} from '@daffodil/order/state';
import { DaffPersonalizedOrder } from '@daffodil/order-personalization';
import { DaffPersonalizedOrderFactory } from '@daffodil/order-personalization/testing';

import { DaffOrderPersonalizationFacade } from './facades/public_api';

describe('@daffodil/order-personalization/state | DaffOrderPersonalizationFacade', () => {
  let store: Store;
  let facade: DaffOrderPersonalizationFacade;
  let order: DaffPersonalizedOrder;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore({
          [DAFF_ORDER_STORE_FEATURE_KEY]: combineReducers(daffOrderReducers),
        }),
      ],
    });

    store = TestBed.inject(Store);
    facade = TestBed.inject(DaffOrderPersonalizationFacade);
    order = TestBed.inject(DaffPersonalizedOrderFactory).create();
    order.items[0].personalization = [];
    store.dispatch(new DaffOrderLoadSuccess(order));
  });

  it('should select the personalization of each item in order', async () => {
    expect(await firstValueFrom(facade.getItemsPersonalization(order.id))).toEqual(order.items.map(({ personalization }) => personalization));
  });

  it('should select the personalization of one item by position', async () => {
    expect(await firstValueFrom(facade.getItemPersonalization(order.id, 0))).toEqual([]);
    expect(await firstValueFrom(facade.getItemPersonalization(order.id, 99))).toEqual([]);
  });

  it('should report whether any item is personalized', async () => {
    expect(await firstValueFrom(facade.hasPersonalization(order.id))).toEqual(order.items.length > 1);
  });

  it('should return an empty list for an unknown order', async () => {
    expect(await firstValueFrom(facade.getItemsPersonalization('unknown'))).toEqual([]);
  });
});
