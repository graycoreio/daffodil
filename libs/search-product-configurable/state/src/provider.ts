import { EnvironmentProviders } from '@angular/core';
import { combineReducers } from '@ngrx/store';

import { daffProductProvideMetaReducers } from '@daffodil/product/state';
import {
  daffProductConfigurableProvideExtraReducers,
  provideDaffProductConfigurableState,
} from '@daffodil/product-configurable/state';
import {
  provideDaffSearchProductState,
  DaffSearchProductStateFeature,
  makeDaffSearchProductStateFeature,
} from '@daffodil/search-product/state';

import { daffSearchProductConfigurableEnsureChildrenMetaReducer } from './reducers/ensure-children.meta-reducer';
import { daffSearchProductConfigurableReducers } from './reducers/public_api';

/**
 * Provides the search product configurable reducers into the configurable product and product states.
 * Includes {@link provideDaffProductConfigurableState}.
 *
 * A feature for {@link provideDaffSearchProductState} or {@link provideDaffSearchProductPageState}, e.g. `provideDaffSearchProductState(withDaffSearchProductConfigurable())`.
 * Combine it with other features in that one call rather than providing the base state again.
 */
export const withDaffSearchProductConfigurable = (): DaffSearchProductStateFeature => makeDaffSearchProductStateFeature([
  provideDaffProductConfigurableState(),
  daffProductConfigurableProvideExtraReducers(combineReducers(daffSearchProductConfigurableReducers)),
  daffProductProvideMetaReducers(daffSearchProductConfigurableEnsureChildrenMetaReducer),
]);

/**
 * Provides the search product configurable reducers into the configurable product and product states.
 * Includes {@link provideDaffSearchProductState}.
 * Calling this alongside another search product extension provides the search product state more than once, which registers its extra search and product reducers twice.
 *
 * @deprecated in favor of {@link withDaffSearchProductConfigurable}, passed to {@link provideDaffSearchProductState}: `provideDaffSearchProductState(withDaffSearchProductConfigurable())`.
 */
export const provideDaffSearchProductConfigurableState = (): EnvironmentProviders => provideDaffSearchProductState(withDaffSearchProductConfigurable());
