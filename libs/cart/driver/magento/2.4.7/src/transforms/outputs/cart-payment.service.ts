import { Injectable } from '@angular/core';

import { DaffCartPaymentMethod } from '@daffodil/cart';
import type {
  MagentoAvailablePaymentMethod,
  MagentoSelectedPaymentMethod,
} from '@daffodil/platform-types-magento/auto';

/**
 * Transforms magento carts into an object usable by daffodil.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffMagentoCartPaymentTransformer {

  /**
   * Transforms the magento CartPayment from the magento cart query into a DaffCartPaymentMethod.
   *
   * @param responsePayment - the response from a magento cart query.
   */
  transform(responsePayment: MagentoAvailablePaymentMethod | MagentoSelectedPaymentMethod): DaffCartPaymentMethod {
    return responsePayment ? {
      method: responsePayment.code,
    } : null;
  }
}
