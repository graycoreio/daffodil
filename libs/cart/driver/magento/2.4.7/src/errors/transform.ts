import { CombinedGraphQLErrors } from '@apollo/client';
import { GraphQLFormattedError } from 'graphql';

import { DaffCartCoupon } from '@daffodil/cart';
import {
  DaffCartDriverErrorMap,
  DaffCartInvalidAPIResponseError,
  DaffInvalidCouponCodeError,
} from '@daffodil/cart/driver';
import { DaffError } from '@daffodil/core';
import {
  daffTransformMagentoError,
  daffMagentoTransformGraphQlError,
} from '@daffodil/driver/magento';
import type { MagentoAddProductsToCartOutput } from '@daffodil/platform-types-magento/auto';

import {
  DaffCartMagentoErrorMap,
  DaffCartMagentoErrorMessageRegexMap,
  DaffCartMagentoUserErrorMap,
} from './map';


/**
 * Transforms a single GraphQL error.
 * Optionally accepts a request payload which can be used in certain cases
 * to add supplemental info to the error.
 */
export function transformMagentoCartGraphQlError(error: GraphQLFormattedError, requestPayload?: unknown): DaffError {
  // TODO: readdress this when we move to eslint
  // eslint-disable-next-line
  for (const code in DaffCartMagentoErrorMessageRegexMap) {
    const matchIndex = error.message.search(DaffCartMagentoErrorMessageRegexMap[code]);

    if (matchIndex > -1 && DaffCartDriverErrorMap[code]) {
      const errObj = new DaffCartDriverErrorMap[code](error.message);

      if (errObj instanceof DaffInvalidCouponCodeError) {
        (<DaffInvalidCouponCodeError>errObj).coupon = (<DaffCartCoupon>requestPayload)?.code;
      }

      return errObj;
    }
  }

  return daffMagentoTransformGraphQlError(error, DaffCartMagentoErrorMap);
}

/**
 * Transforms only the first GraphQL error with the cart magento error transformer,
 * otherwise falls back to a standard Magento error transform.
 */
export function transformCartMagentoError(error, requestPayload?: unknown) {
  if (CombinedGraphQLErrors.is(error)) {
    return transformMagentoCartGraphQlError(error.errors[0], requestPayload);
  } else {
    return daffTransformMagentoError(error, DaffCartMagentoErrorMap);
  }
}

/**
 * Transforms a user error of Magento's `addProductsToCart` mutation.
 * The type of the error is read from the mutation because it is not the same in every version of Magento.
 */
export function magentoCartTransformUserError(error: MagentoAddProductsToCartOutput['user_errors'][number]): DaffError {
  return new (DaffCartMagentoUserErrorMap[error.code] || DaffCartInvalidAPIResponseError)(error.message);
}
