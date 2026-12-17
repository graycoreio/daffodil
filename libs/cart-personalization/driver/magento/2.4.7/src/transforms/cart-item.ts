import { DaffCartItem } from '@daffodil/cart';
import { DaffPersonalizedCartItem } from '@daffodil/cart-personalization';
import {
  DaffAppliedPersonalization,
  DaffAppliedPersonalizationValue,
} from '@daffodil/product-personalization';

import {
  MagentoCartItemSelectedOptionPriceType,
  MagentoPersonalizedCartItem,
  MagentoSelectedCustomizableOption,
  MagentoSelectedCustomizableOptionValue,
} from '../models/public_api';

/**
 * The Magento option types whose values are chosen from a list. The values of other types are entered by the shopper.
 */
export const MAGENTO_CART_PERSONALIZATION_SELECT_TYPES: ReadonlyArray<string> = ['drop_down', 'radio', 'checkbox', 'multiple'];

const transformValue = (isSelect: boolean) => (value: MagentoSelectedCustomizableOptionValue): DaffAppliedPersonalizationValue => ({
  id: isSelect ? value.customizable_option_value_uid : null,
  // entered options carry the shopper's text in `value`
  label: isSelect ? value.label : (value.value || value.label),
  // Magento reports percentage surcharges as the percentage, so only fixed amounts are copied
  ...(value.price?.value && value.price.type !== MagentoCartItemSelectedOptionPriceType.Percent
    ? { price: value.price.value }
    : {}),
});

/**
 * Transforms a customizable option of a Magento cart item into an applied personalization.
 */
export const magentoCartPersonalizationTransformSelectedOption = (option: MagentoSelectedCustomizableOption): DaffAppliedPersonalization => ({
  optionId: option.customizable_option_uid,
  label: option.label,
  values: (option.values ?? []).map(transformValue(MAGENTO_CART_PERSONALIZATION_SELECT_TYPES.includes(option.type))),
});

/**
 * Adds the personalization of a Magento cart item to the Daffodil cart item.
 */
export const magentoCartPersonalizationCartItemTransform = (daffCartItem: DaffCartItem, magentoCartItem: MagentoPersonalizedCartItem): DaffPersonalizedCartItem => ({
  ...daffCartItem,
  personalization: [...(magentoCartItem.customizable_options ?? [])]
    .filter((option) => !!option)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map(magentoCartPersonalizationTransformSelectedOption),
});
