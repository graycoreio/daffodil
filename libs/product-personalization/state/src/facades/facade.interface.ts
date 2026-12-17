import { Observable } from 'rxjs';

import { DaffStoreFacade } from '@daffodil/core/state';
import { DaffProduct } from '@daffodil/product';
import {
  DaffPersonalizationInputBase,
  DaffPersonalizationOptionBase,
  DaffPersonalizationValidationError,
  DaffPersonalizationValues,
} from '@daffodil/product-personalization';

/**
 * Exposes the shopper's personalization of products.
 */
export interface DaffProductPersonalizationFacadeInterface<T extends DaffProduct = DaffProduct> extends DaffStoreFacade<any> {
  /**
   * The product's personalization options.
   */
  getOptions(id: T['id']): Observable<Array<DaffPersonalizationOptionBase>>;
  /**
   * The values the shopper has entered, keyed by option ID.
   */
  getValues(id: T['id']): Observable<DaffPersonalizationValues>;
  /**
   * The personalization inputs to send with the cart item, built from the non-empty values.
   */
  getInput(id: T['id']): Observable<Array<DaffPersonalizationInputBase>>;
  /**
   * The problems with the entered values, including missing required values.
   */
  getErrors(id: T['id']): Observable<Array<DaffPersonalizationValidationError>>;
  /**
   * Whether the entered values can be added to the cart.
   */
  isValid(id: T['id']): Observable<boolean>;
  /**
   * The total surcharge for the entered values.
   */
  getPriceAdjustment(id: T['id']): Observable<number>;
  /**
   * The product's price after its discount, plus the surcharge for the entered values.
   */
  getPrice(id: T['id']): Observable<number>;
}
