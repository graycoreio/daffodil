import {
  ShopifyProductNode,
  ShopifyProductGraph,
} from '@daffodil/driver/shopify/types';

export interface ShopifyProductAllResponse {
  products?: ShopifyProductGraph;
}

export interface ShopifyProductSingleResponse {
  product: ShopifyProductNode;
};
