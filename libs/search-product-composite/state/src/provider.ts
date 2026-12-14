import { EnvironmentProviders } from '@angular/core';
import { combineReducers } from '@ngrx/store';

import { daffProductProvideMetaReducers } from '@daffodil/product/state';
import {
  daffProductCompositeProvideExtraReducers,
  provideDaffProductCompositeState,
} from '@daffodil/product-composite/state';
import {
  provideDaffSearchProductState,
  DaffSearchProductStateFeature,
  makeDaffSearchProductStateFeature,
} from '@daffodil/search-product/state';

import { daffSearchProductCompositeEnsureItemsMetaReducer } from './reducers/ensure-items.meta-reducer';
import { daffSearchProductCompositeReducers } from './reducers/public_api';

/**
 * Provides the search product composite reducers into the composite product and product states.
 * Includes {@link provideDaffProductCompositeState}.
 *
 * A feature for {@link provideDaffSearchProductState} or {@link provideDaffSearchProductPageState}, e.g. `provideDaffSearchProductState(withDaffSearchProductComposite())`.
 * Combine it with other features in that one call rather than providing the base state again.
 */
export const withDaffSearchProductComposite = (): DaffSearchProductStateFeature => makeDaffSearchProductStateFeature([
  provideDaffProductCompositeState(),
  ...daffProductCompositeProvideExtraReducers(combineReducers(daffSearchProductCompositeReducers)),
  ...daffProductProvideMetaReducers(daffSearchProductCompositeEnsureItemsMetaReducer),
]);

/**
 * Provides the search product composite reducers into the composite product and product states.
 * Includes {@link provideDaffSearchProductState}.
 * Calling this alongside another search product extension provides the search product state more than once, which registers its extra search and product reducers twice.
 *
 * @deprecated in favor of {@link withDaffSearchProductComposite}, passed to {@link provideDaffSearchProductState}: `provideDaffSearchProductState(withDaffSearchProductComposite())`.
 */
export const provideDaffSearchProductCompositeState = (): EnvironmentProviders => provideDaffSearchProductState(withDaffSearchProductComposite());
