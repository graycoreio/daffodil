import { RequestInfo } from 'angular-in-memory-web-api';

import { DaffCart } from '@daffodil/cart';

import { DaffCartInMemoryCartTransform } from '../injection-tokens/cart-transforms/type';
import { DaffCartInMemoryExtraAttributesHook } from '../injection-tokens/extra-attributes-hook.token';

/**
 * Prepares a cart to be returned by the in-memory backend.
 * It sets the `extra_attributes` of the cart with the extra attributes hook, and then runs the cart transforms in order.
 *
 * @param reqInfo the request.
 * @param cart the cart to return.
 * @param extraAttributesHook the hook that returns the extra attributes of the cart.
 * @param transforms the cart transforms to run.
 * @param storedCart the cart that the extra attributes hook is called with, if it is not the cart to return.
 */
export function daffCartInMemoryTransformCart(
  reqInfo: RequestInfo,
  cart: DaffCart,
  extraAttributesHook: DaffCartInMemoryExtraAttributesHook,
  transforms: DaffCartInMemoryCartTransform[],
  storedCart: DaffCart = cart,
): DaffCart {
  return transforms.reduce(
    (acc, transform) => transform(acc, reqInfo),
    {
      ...cart,
      extra_attributes: extraAttributesHook(reqInfo, storedCart),
    },
  );
}
