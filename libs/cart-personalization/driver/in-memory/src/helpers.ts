import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

const normalize = (applied: Array<DaffAppliedPersonalization> = []): string =>
  JSON.stringify(
    applied
      .map(({ optionId, values }) => [optionId, values.map(({ id, label }) => [id, label]).sort()])
      .sort(([a], [b]) => String(a).localeCompare(String(b))),
  );

/**
 * Whether two lists of applied personalization have the same options and values, regardless of order.
 */
export const daffCartPersonalizationAppliedEqual = (
  a: Array<DaffAppliedPersonalization> | undefined,
  b: Array<DaffAppliedPersonalization> | undefined,
): boolean => normalize(a) === normalize(b);
