import { DaffCartItemInput } from '@daffodil/cart';
import { MagentoCartItemInput } from '@daffodil/cart/driver/magento/2.4.7';
import { DaffPersonalizedCartItemInput } from '@daffodil/cart-personalization';
import { DaffCartPersonalizationUnsupportedTypeError } from '@daffodil/cart-personalization/driver';
import { magentoDateTimeRequestTransform } from '@daffodil/driver/magento/2.4.7';
import {
  DaffDatePersonalizationInput,
  DaffMultiselectPersonalizationInput,
  DaffPersonalizationOptionType,
  DaffSelectPersonalizationInput,
  DaffSwatchPersonalizationInput,
  DaffTextPersonalizationInput,
} from '@daffodil/product-personalization';

import { MagentoCartPersonalizationInputTransform } from '../interfaces/public_api';

// Magento only reads the hour and minute of time-only options, but still requires a full date.
const PLACEHOLDER_DATE = '1970-01-01';

/**
 * Converts a date option value into the `Y-m-d H:i:s` format that Magento's GraphQL requires for date options.
 * Time-only values get a placeholder date.
 */
export const magentoCartPersonalizationFormatDate = (value: string): string => {
  const time = value.match(/^(\d{2}:\d{2})(:\d{2})?$/);

  return time
    ? `${PLACEHOLDER_DATE} ${time[1]}${time[2] ?? ':00'}`
    : magentoDateTimeRequestTransform(value);
};

/**
 * The input transforms for the built-in personalization types.
 * Entered values are sent as `entered_options` keyed by the option's UID.
 * Chosen values are sent as `selected_options` using the value UIDs.
 */
export const MAGENTO_CART_PERSONALIZATION_BUILT_IN_INPUT_TRANSFORMS: Array<MagentoCartPersonalizationInputTransform<any>> = [
  <MagentoCartPersonalizationInputTransform<DaffTextPersonalizationInput>>{
    type: DaffPersonalizationOptionType.Text,
    transform: (input) => ({ entered_options: [{ uid: input.optionId, value: input.value }]}),
  },
  <MagentoCartPersonalizationInputTransform<DaffDatePersonalizationInput>>{
    type: DaffPersonalizationOptionType.Date,
    transform: (input) => ({ entered_options: [{ uid: input.optionId, value: magentoCartPersonalizationFormatDate(input.value) }]}),
  },
  <MagentoCartPersonalizationInputTransform<DaffSelectPersonalizationInput>>{
    type: DaffPersonalizationOptionType.Select,
    transform: (input) => ({ selected_options: [input.value]}),
  },
  <MagentoCartPersonalizationInputTransform<DaffSwatchPersonalizationInput>>{
    type: DaffPersonalizationOptionType.Swatch,
    transform: (input) => ({ selected_options: [input.value]}),
  },
  <MagentoCartPersonalizationInputTransform<DaffMultiselectPersonalizationInput>>{
    type: DaffPersonalizationOptionType.Multiselect,
    transform: (input) => ({ selected_options: [...input.value]}),
  },
];

/**
 * Builds the cart item input transform that adds the personalization of a cart item input to the Magento input.
 * Personalization is appended to any `selected_options` already set for the item's kind, such as bundle selections.
 *
 * @throws {DaffCartPersonalizationUnsupportedTypeError} when an input's type has no registered transform.
 */
export const magentoCartPersonalizationInputTransform = (transforms: Array<MagentoCartPersonalizationInputTransform<any>>) => {
  const transformsByType = transforms.reduce<Record<string, MagentoCartPersonalizationInputTransform<any>>>(
    (acc, transform) => {
      acc[transform.type] = transform;
      return acc;
    },
    {},
  );

  return (magentoInput: MagentoCartItemInput, daffInput: DaffCartItemInput): MagentoCartItemInput =>
    ((<DaffPersonalizedCartItemInput>daffInput).personalization ?? []).reduce((acc, input) => {
      const transform = transformsByType[input.type];
      if (!transform) {
        throw new DaffCartPersonalizationUnsupportedTypeError(`No Magento cart input transform is registered for the personalization type "${input.type}".`);
      }
      const { selected_options, entered_options } = transform.transform(input);

      return {
        ...acc,
        ...(selected_options?.length ? { selected_options: [...(acc.selected_options ?? []), ...selected_options]} : {}),
        ...(entered_options?.length ? { entered_options: [...(acc.entered_options ?? []), ...entered_options]} : {}),
      };
    }, magentoInput);
};
