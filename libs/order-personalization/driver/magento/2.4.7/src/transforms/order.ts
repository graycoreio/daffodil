import {
  DaffConfigurableOrderItem,
  DaffOrder,
  DaffOrderItem,
} from '@daffodil/order';
import {
  MagentoOrderItem,
  MagentoOrderItemOption,
  MagentoOrderItemType,
} from '@daffodil/order/driver/magento/2.4.1';
import {
  DaffPersonalizedOrder,
  DaffPersonalizedOrderItem,
} from '@daffodil/order-personalization';
import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

const toApplied = (option: MagentoOrderItemOption): DaffAppliedPersonalization => ({
  optionId: null,
  label: option.label,
  values: [{ id: null, label: option.value }],
});

/**
 * Adds the personalization of a Magento order item to the Daffodil order item.
 *
 * Magento's order item GraphQL only reports customizable options as label/value pairs, so option and value IDs are `null`.
 * It also puts text-like options in `selected_options` and choice options in `entered_options`,
 * and when a product has customizable options it reports them instead of a configurable item's attributes.
 * So for configurable items:
 * - when `entered_options` has entries, both lists are customizable options and the item's `attributes` are cleared
 * - otherwise `selected_options` is treated as the configurable attributes and the item has no personalization
 */
export const magentoOrderPersonalizationTransformItem = <T extends DaffOrderItem>(daffItem: T, magentoItem: MagentoOrderItem | undefined): T & DaffPersonalizedOrderItem => {
  const selected = magentoItem?.selected_options ?? [];
  const entered = magentoItem?.entered_options ?? [];

  if (magentoItem?.product_type === MagentoOrderItemType.Configurable) {
    return entered.length
      ? {
        ...daffItem,
        attributes: [],
        personalization: [...selected, ...entered].map(toApplied),
      }
      : {
        ...daffItem,
        personalization: [],
      };
  }

  return {
    ...daffItem,
    personalization: [...selected, ...entered].map(toApplied),
  };
};

/**
 * Adds the personalization of a Magento order's items to the Daffodil order.
 * The base order transform builds `items` in the same order as the Magento items, so they are matched by index.
 */
export const magentoOrderPersonalizationTransformOrder = (daffOrder: DaffOrder, magentoOrder: { items?: Array<MagentoOrderItem> }): DaffPersonalizedOrder => ({
  ...daffOrder,
  items: (daffOrder.items ?? []).map((item, i) => magentoOrderPersonalizationTransformItem(<DaffOrderItem | DaffConfigurableOrderItem>item, magentoOrder.items?.[i])),
});
