import {
  ShopifyProduct,
  ShopifyProductConnection,
} from '@daffodil/platform-types-shopify';

export interface ShopifyProductAllResponse {
  products?: ShopifyProductConnection;
}

export interface ShopifyProductSingleResponse {
  product: ShopifyProduct;
};
