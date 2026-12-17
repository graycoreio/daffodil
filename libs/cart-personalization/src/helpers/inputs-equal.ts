import { DaffPersonalizationInputBase } from '@daffodil/product-personalization';

const normalize = (inputs: Array<DaffPersonalizationInputBase> = []): string =>
  JSON.stringify(
    [...inputs]
      .map(({ optionId, type, value }) => [optionId, type, Array.isArray(value) ? [...value].sort() : value])
      .sort(([a], [b]) => String(a).localeCompare(String(b))),
  );

/**
 * Whether two lists of personalization inputs describe the same personalization, regardless of order.
 * A missing list counts as an empty one.
 */
export const daffCartPersonalizationInputsEqual = (
  a: Array<DaffPersonalizationInputBase> | undefined,
  b: Array<DaffPersonalizationInputBase> | undefined,
): boolean => normalize(a) === normalize(b);
