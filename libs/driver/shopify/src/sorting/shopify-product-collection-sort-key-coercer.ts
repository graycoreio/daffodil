import { ShopifyProductCollectionSortKeys } from '@daffodil/platform-types-shopify';

const SORT_KEYS: Record<ShopifyProductCollectionSortKeys, true> = {
  BEST_SELLING: true,
  COLLECTION_DEFAULT: true,
  CREATED: true,
  ID: true,
  MANUAL: true,
  PRICE: true,
  RELEVANCE: true,
  TITLE: true,
};

/**
 * Checks if a string is a valid, and coerces it into a `ShopifyProductCollectionSortKeys` object, or returns the CollectionDefault sortkey
 */
export const shopifyProductCollectionSortKeyCoercer = (sortkey: string): ShopifyProductCollectionSortKeys =>
  SORT_KEYS[sortkey] ? (<ShopifyProductCollectionSortKeys>sortkey) : 'COLLECTION_DEFAULT';
