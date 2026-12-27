import { DaffCartItem } from '@daffodil/cart';
import type {
  MagentoBundleCartItem,
  MagentoCartItemInterface,
  MagentoConfigurableCartItem,
} from '@daffodil/platform-types-magento/auto';

import { transformMagentoBundleCartItem } from './bundle-cart-item-transformer';
import { transformMagentoConfigurableCartItem } from './configurable-cart-item-transformer';
import { transformMagentoSimpleCartItem } from './simple-cart-item-transformer';
import { DaffCartMagentoCartItemTransform } from '../../../interfaces/public_api';

/**
 * The standard transform for a magento cart item.
 */
export const daffTransformMagentoCartItem = (cartItem: MagentoCartItemInterface) => {
  // the types of a GraphQL interface have a `__typename`, the interface doesn't
  switch((<{ __typename?: string }>cartItem).__typename) {
    case 'BundleCartItem':
      return transformMagentoBundleCartItem(<MagentoBundleCartItem>cartItem);
    case 'ConfigurableCartItem':
      return transformMagentoConfigurableCartItem(<MagentoConfigurableCartItem>cartItem);
    case 'SimpleCartItem':
    default:
      return transformMagentoSimpleCartItem(cartItem);
  }
};

/**
 * Transforms the MagentoCartItemInterface into a DaffCartItem using the provided transforms.
 */
export const transformMagentoCartItem = (daffCartItem: DaffCartItem, cartItem: MagentoCartItemInterface, transforms: DaffCartMagentoCartItemTransform[] = []): DaffCartItem =>
  transforms.reduce(
    (item, transform) => transform(item, cartItem),
    daffCartItem,
  );
