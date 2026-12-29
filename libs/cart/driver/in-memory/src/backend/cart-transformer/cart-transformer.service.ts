import {
  Inject,
  Injectable,
} from '@angular/core';
import { RequestInfo } from 'angular-in-memory-web-api';

import { DaffCart } from '@daffodil/cart';

import {
  DAFF_CART_IN_MEMORY_CART_TRANSFORMS,
  DAFF_CART_IN_MEMORY_EXTRA_ATTRIBUTES_HOOK,
  DaffCartInMemoryCartTransform,
  DaffCartInMemoryExtraAttributesHook,
} from '../../injection-tokens/public_api';

/**
 * Prepares a cart to be returned by the in-memory backend.
 * It sets the `extra_attributes` of the cart with the extra attributes hook, and then runs the cart transforms.
 *
 * @docs-private
 */
@Injectable({
  providedIn: 'root',
})
export class DaffInMemoryBackendCartTransformer {
  constructor(
    @Inject(DAFF_CART_IN_MEMORY_EXTRA_ATTRIBUTES_HOOK) private extraFieldsHook: DaffCartInMemoryExtraAttributesHook,
    @Inject(DAFF_CART_IN_MEMORY_CART_TRANSFORMS) private transforms: DaffCartInMemoryCartTransform[],
  ) {}

  /**
   * Returns the cart to send in a response.
   *
   * @param reqInfo the request.
   * @param cart the cart to return.
   * @param storedCart the cart that the extra attributes hook is called with, if it is not the cart to return.
   */
  transform(reqInfo: RequestInfo, cart: DaffCart, storedCart: DaffCart = cart): DaffCart {
    return this.transforms.reduce(
      (acc, transform) => transform(acc, reqInfo),
      {
        ...cart,
        extra_attributes: this.extraFieldsHook(reqInfo, storedCart),
      },
    );
  }
}
