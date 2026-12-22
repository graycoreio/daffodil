import { DaffGetCategoryResponse } from '@daffodil/category';
import { DaffSortDirectionEnum } from '@daffodil/core';
import { ShopifyCategory } from '@daffodil/driver/shopify';
import { ShopifyProductCollectionSortKeys } from '@daffodil/platform-types-shopify';
import { daffShopifyProductTransformer } from '@daffodil/product/driver/shopify';

import { daffShopifyProductFiltersTransformer } from './shopify-daff-product-filters-transform';
import { ShopifyCollectionProductVariables } from '../queries/public_api';

/**
 * The sort keys of the products of a collection, by their label.
 */
const SORT_OPTIONS: Record<string, ShopifyProductCollectionSortKeys> = {
  BestSelling: 'BEST_SELLING',
  CollectionDefault: 'COLLECTION_DEFAULT',
  Created: 'CREATED',
  Id: 'ID',
  Manual: 'MANUAL',
  Price: 'PRICE',
  Relevance: 'RELEVANCE',
  Title: 'TITLE',
};

/**
 * Transforms a `ShopifyCategory` into a {@link DaffGetCategoryResponse} object.
 *
 * @param collection
 * @param variables - variables used in getCategory/getCategoryByUrl request query
 */
export const daffShopifyCategoryTransformer = (collection: ShopifyCategory, variables: ShopifyCollectionProductVariables): DaffGetCategoryResponse => ({
  products: collection.products.nodes.map(daffShopifyProductTransformer),
  category:  {
    name: collection.title,
    description: collection.description,
    product_ids: collection.products.nodes.map(node => node.id),
    url: `/Collection/${collection.handle}`,
    id: `/${collection.id}`,
    meta_description: collection.description,
    meta_title: collection.title,
    children_count: 0,
    children: [],
    breadcrumbs: [
      {
        id: `/`,
        url: `/`,
        name: 'Store',
        level: 0,
      },
      {
        id: `/${collection.id}`,
        url: `/Collection/${collection.handle}`,
        name: collection.title,
        level: 1,
      },
    ],
  },
  categoryPageMetadata: {
    id: `/${collection.id}`,
    ids: collection.products.nodes.map(node => node.id),
    currentPage: 1,
    totalPages: 1,
    pageSize: variables.first,
    count: undefined,
    sortOptions: {
      default: 'COLLECTION_DEFAULT',
      options: Object.entries(SORT_OPTIONS).map(([label, value]) => ({ label, value })),
    },
    appliedSortOption: {
      label: variables.sortKey,
      value: variables.sortKey,
    },
    appliedSortDirection: variables.reverse ? DaffSortDirectionEnum.Descending : DaffSortDirectionEnum.Ascending,
    filters: daffShopifyProductFiltersTransformer(variables.filters, collection.products.filters),
  },
});
