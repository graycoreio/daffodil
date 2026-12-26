export type Maybe<T> = T | null;

export interface ShopifyQueryRoot {
  __typename?: 'QueryRoot';
  product?: Maybe<ShopifyProduct>;
}

export interface ShopifyProduct {
  __typename?: 'Product';
  handle: string;
  id: string;
  title: string;
}
