import {
  Inject,
  Injectable,
} from '@angular/core';
import {
  Action,
  Store,
} from '@ngrx/store';
import {
  combineLatest,
  Observable,
} from 'rxjs';
import { map } from 'rxjs/operators';

import { DaffProduct } from '@daffodil/product';
import {
  DAFF_PERSONALIZATION_TYPES,
  DaffPersonalizationTypeDefinition,
  DaffPersonalizationInputBase,
  DaffPersonalizationOptionBase,
  DaffPersonalizationTypeMap,
  DaffPersonalizationValidationError,
  DaffPersonalizationValues,
  daffPersonalizationBuildInputs,
  daffPersonalizationPriceAdjustment,
  daffPersonalizationTypeMap,
  daffPersonalizationValidate,
} from '@daffodil/product-personalization';

import { DaffProductPersonalizationFacadeInterface } from './facade.interface';
import { DaffProductPersonalizationStateRootSlice } from '../reducers/reducers-state.interface';
import { getDaffProductPersonalizationSelectors } from '../selectors/public_api';

/**
 * Exposes the shopper's personalization of products.
 * Validation and pricing use the personalization types registered with `provideDaffPersonalizationTypes`.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffProductPersonalizationFacade<T extends DaffProduct = DaffProduct> implements DaffProductPersonalizationFacadeInterface<T> {
  private selectors = getDaffProductPersonalizationSelectors<T>();

  private typeMap: DaffPersonalizationTypeMap;

  constructor(
    private store: Store<DaffProductPersonalizationStateRootSlice<T>>,
    @Inject(DAFF_PERSONALIZATION_TYPES) types: Array<DaffPersonalizationTypeDefinition>,
  ) {
    this.typeMap = daffPersonalizationTypeMap(types);
  }

  getOptions(id: T['id']): Observable<Array<DaffPersonalizationOptionBase>> {
    return this.store.select(this.selectors.selectProductPersonalizationOptions(id));
  }

  getValues(id: T['id']): Observable<DaffPersonalizationValues> {
    return this.store.select(this.selectors.selectProductPersonalizationValues(id));
  }

  getInput(id: T['id']): Observable<Array<DaffPersonalizationInputBase>> {
    return this.combine(id, (options, values) => daffPersonalizationBuildInputs(this.typeMap, options, values));
  }

  getErrors(id: T['id']): Observable<Array<DaffPersonalizationValidationError>> {
    return this.combine(id, (options, values) => daffPersonalizationValidate(this.typeMap, options, values));
  }

  isValid(id: T['id']): Observable<boolean> {
    return this.getErrors(id).pipe(map((errors) => errors.length === 0));
  }

  getPriceAdjustment(id: T['id']): Observable<number> {
    return combineLatest([
      this.getOptions(id),
      this.getValues(id),
      this.store.select(this.selectors.selectProductPersonalizationBasePrice(id)),
    ]).pipe(
      map(([options, values, basePrice]) => daffPersonalizationPriceAdjustment(this.typeMap, options, values, basePrice)),
    );
  }

  getPrice(id: T['id']): Observable<number> {
    return combineLatest([
      this.store.select(this.selectors.selectProductPersonalizationBasePrice(id)),
      this.getPriceAdjustment(id),
    ]).pipe(
      map(([basePrice, adjustment]) => basePrice + adjustment),
    );
  }

  dispatch(action: Action) {
    this.store.dispatch(action);
  }

  private combine<R>(id: T['id'], project: (options: Array<DaffPersonalizationOptionBase>, values: DaffPersonalizationValues) => R): Observable<R> {
    return combineLatest([this.getOptions(id), this.getValues(id)]).pipe(
      map(([options, values]) => project(options, values)),
    );
  }
}
