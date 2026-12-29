import { RequestInfo } from 'angular-in-memory-web-api';

import { DaffCart } from '@daffodil/cart';

/**
 * A function that changes a cart before the in-memory backend returns it.
 * It takes the cart and the request, and returns the cart to return in its place.
 */
export type DaffCartInMemoryCartTransform = (cart: DaffCart, reqInfo: RequestInfo) => DaffCart;
