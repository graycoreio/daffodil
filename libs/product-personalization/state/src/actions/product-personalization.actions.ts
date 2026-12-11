import { Action } from '@ngrx/store';

import { DaffProduct } from '@daffodil/product';
import { DaffPersonalizationOptionBase } from '@daffodil/product-personalization';

export enum DaffProductPersonalizationActionTypes {
  ProductPersonalizationApplyAction = '[@daffodil/product-personalization] Product Personalization Apply Action',
  ProductPersonalizationRemoveAction = '[@daffodil/product-personalization] Product Personalization Remove Action',
  ProductPersonalizationResetAction = '[@daffodil/product-personalization] Product Personalization Reset Action',
}

/**
 * Sets the shopper's value for one of a product's personalization options.
 */
export class DaffProductPersonalizationApply<T extends DaffProduct = DaffProduct, V = unknown> implements Action {
  readonly type = DaffProductPersonalizationActionTypes.ProductPersonalizationApplyAction;

  constructor(public productId: T['id'], public optionId: DaffPersonalizationOptionBase['id'], public value: V) {}
}

/**
 * Clears the shopper's value for one of a product's personalization options.
 */
export class DaffProductPersonalizationRemove<T extends DaffProduct = DaffProduct> implements Action {
  readonly type = DaffProductPersonalizationActionTypes.ProductPersonalizationRemoveAction;

  constructor(public productId: T['id'], public optionId: DaffPersonalizationOptionBase['id']) {}
}

/**
 * Clears all of the shopper's personalization values for a product, for example after it is added to the cart.
 */
export class DaffProductPersonalizationReset<T extends DaffProduct = DaffProduct> implements Action {
  readonly type = DaffProductPersonalizationActionTypes.ProductPersonalizationResetAction;

  constructor(public productId: T['id']) {}
}

export type DaffProductPersonalizationActions<T extends DaffProduct = DaffProduct> =
  | DaffProductPersonalizationApply<T>
  | DaffProductPersonalizationRemove<T>
  | DaffProductPersonalizationReset<T>;
