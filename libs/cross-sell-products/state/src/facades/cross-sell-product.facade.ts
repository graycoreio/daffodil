import { Injectable } from '@angular/core';
import {
  Action,
  Store,
  select,
} from '@ngrx/store';
import { Observable } from 'rxjs';

import { DaffProduct } from '@daffodil/product';

import { DaffCrossSellProductsFacadeInterface } from './cross-sell-product-facade.interface';
import { DaffCrossSellProductStateRootSlice } from '../reducers/reducers-state.interface';
import { selectCrossSellProducts } from '../selectors/public_api';

/**
 * @inheritdoc
 */
@Injectable({
  providedIn: 'root',
})
export class DaffCrossSellProductsFacade implements DaffCrossSellProductsFacadeInterface {
  crossSellProducts$: Observable<DaffProduct[]>;

  constructor(private store: Store<DaffCrossSellProductStateRootSlice>) {
    this.crossSellProducts$ = this.store.pipe(select(selectCrossSellProducts));
  }

  dispatch(action: Action<string>) {
    return this.store.dispatch(action);
  }
}
