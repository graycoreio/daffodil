export type Maybe<T> = T | null;

export interface MagentoQuery {
  __typename?: 'Query';
  products?: Maybe<MagentoProducts>;
}

export interface MagentoProducts {
  __typename?: 'Products';
  items?: Maybe<Array<Maybe<MagentoProductInterface>>>;
}

export interface MagentoProductInterface {
  manufacturer?: Maybe<number>;
  sku?: Maybe<string>;
  uid: string;
}

export interface MagentoSimpleProduct extends MagentoProductInterface {
  __typename?: 'SimpleProduct';
  manufacturer?: Maybe<number>;
  sku?: Maybe<string>;
  uid: string;
  weight?: Maybe<number>;
}
