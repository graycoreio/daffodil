import {
  DaffCartItemInputType,
  DaffConfigurableCartItem,
  DaffConfigurableCartItemAttribute,
} from '@daffodil/cart';
import type { MagentoConfigurableCartItem } from '@daffodil/platform-types-magento/auto';

import { transformMagentoSimpleCartItem } from './simple-cart-item-transformer';

function transformConfigurableCartItemAttribute(
  option: MagentoConfigurableCartItem['configurable_options'][0],
): DaffConfigurableCartItemAttribute {
  return {
    attribute_label: option.option_label,
    value_label: option.value_label,
  };
}

/**
 * Transforms a MagentoConfigurableCartItem into a DaffCartItem.
 *
 * @param response the response from a magento cart query.
 */
export function transformMagentoConfigurableCartItem(configurableCartItem: MagentoConfigurableCartItem): DaffConfigurableCartItem {
  return {
    ...transformMagentoSimpleCartItem(configurableCartItem),
    type: DaffCartItemInputType.Configurable,
    attributes: configurableCartItem.configurable_options.map(transformConfigurableCartItemAttribute),
  };
}
