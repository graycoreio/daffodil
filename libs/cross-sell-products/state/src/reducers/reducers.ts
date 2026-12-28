import { InjectionToken } from '@angular/core';
import { ActionReducerMap } from '@ngrx/store';

import { DaffCrossSellProductsReducersState } from './reducers-state.interface';

/**
 * The reducers of the cross-sell product feature area.
 * `provideDaffCrossSellState` provides them, because they need the cart retrieval actions of the injector.
 */
export const DAFF_CROSS_SELL_PRODUCTS_REDUCERS = new InjectionToken<ActionReducerMap<DaffCrossSellProductsReducersState>>('DAFF_CROSS_SELL_PRODUCTS_REDUCERS');
