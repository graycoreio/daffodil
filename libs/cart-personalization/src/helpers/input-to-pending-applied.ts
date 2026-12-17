import {
  DaffAppliedPersonalization,
  DaffPersonalizationInputBase,
} from '@daffodil/product-personalization';

const isLabelable = (value: unknown): value is string | number =>
  typeof value === 'string' || typeof value === 'number';

/**
 * Builds a placeholder applied personalization from an input alone, for display while the item is being added,
 * when the personalization options of the product are not known.
 * Option labels are not known from the input, so they are left empty. Entered values are used as value labels.
 * Values that are not strings or numbers, such as the object value of a custom type, cannot be labeled
 * without their option, so they are left out.
 */
export const daffCartPersonalizationInputToPendingApplied = (input: DaffPersonalizationInputBase): DaffAppliedPersonalization => ({
  optionId: input.optionId,
  label: '',
  values: (Array.isArray(input.value) ? input.value : [input.value])
    .filter(isLabelable)
    .map((value) => ({
      id: null,
      label: String(value),
    })),
});
