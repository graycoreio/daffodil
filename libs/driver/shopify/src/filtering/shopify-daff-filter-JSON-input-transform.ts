import { ShopifyFilter } from '@daffodil/platform-types-shopify';

/**
 * Transforms a shopifyFilterJSONInput string `ShopifyFilter` into a JSON object that can later be parsed for useful filtering information.
 */
export const daffShopifyFilterJSONInputResultTransformer = (shopifyFilterJSONInput: ShopifyFilter['values'][number]['input']): any => {
  const parsedData = JSON.parse(shopifyFilterJSONInput);
  return parsedData;
};
