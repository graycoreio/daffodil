import { DaffFilterEqualOption } from '@daffodil/core';
import {
  ShopifyFilter,
  ShopifyProductFilter,
} from '@daffodil/platform-types-shopify';

import { daffShopifyIsFilterApplied } from './shopify-daff-filter-applied-check';

/**
 * Transforms a ShopifyFilter['values'] `ShopifyFilter` object into daffodil-readable filter options
 */
export const daffShopifyFilterOptionsTransformer = (shopifyFilterValues: ShopifyFilter['values'], appliedFilters: ShopifyProductFilter[]): Record<DaffFilterEqualOption['value'], DaffFilterEqualOption> => {
  const filterOptions: Record<DaffFilterEqualOption['value'], DaffFilterEqualOption> = {};
  for (const option of shopifyFilterValues) {
    filterOptions[option.label] = {
      label: option.label,
      value: option.input,
      count: undefined,
      applied: daffShopifyIsFilterApplied(option.input, appliedFilters),
    };
  }
  return filterOptions;
};
