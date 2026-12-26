import {
  describe,
  expect,
  it,
} from 'vitest';

import { parsePlatformTypes } from './platform-types';

describe('graphql | parsePlatformTypes', () => {
  it('reads the type that each field of a type returns', () => {
    const schema = parsePlatformTypes(`
      export type Maybe<T> = T | null;
      export interface MagentoCart {
        __typename?: 'Cart';
        email?: Maybe<string>;
        items?: Maybe<Array<Maybe<MagentoCartItemInterface>>>;
        prices: MagentoCartPrices;
      }
    `, 'Magento');

    expect([...schema.fields.get('Cart')]).toEqual([
      ['email', undefined],
      ['items', 'CartItemInterface'],
      ['prices', 'CartPrices'],
    ]);
  });

  it('reads the object types that an interface can resolve to', () => {
    const schema = parsePlatformTypes(`
      export interface MagentoProductInterface { uid: string; }
      export interface MagentoRoutableInterface { relative_url?: string; }
      export interface MagentoSimpleProduct extends MagentoProductInterface, MagentoRoutableInterface { __typename?: 'SimpleProduct'; }
      export interface MagentoCmsPage extends MagentoRoutableInterface { __typename?: 'CmsPage'; }
    `, 'Magento');

    expect([...schema.possibleTypes]).toEqual([
      ['ProductInterface', ['SimpleProduct']],
      ['RoutableInterface', ['SimpleProduct', 'CmsPage']],
    ]);
  });

  it('reads the object types that a union can resolve to, and not an enum', () => {
    const schema = parsePlatformTypes(`
      export interface MagentoCmsPage { __typename?: 'CmsPage'; }
      export interface MagentoSimpleProduct { __typename?: 'SimpleProduct'; }
      export type MagentoSearchResult = MagentoCmsPage | MagentoSimpleProduct;
      export type MagentoSortEnum =
        | 'ASC'
        | 'DESC';
    `, 'Magento');

    expect([...schema.possibleTypes]).toEqual([
      ['SearchResult', ['CmsPage', 'SimpleProduct']],
    ]);
    expect([...schema.fields.get('SearchResult')]).toEqual([]);
    expect(schema.fields.has('SortEnum')).toBe(false);
  });

  it('leaves out the types that do not have the prefix', () => {
    const schema = parsePlatformTypes(`
      export interface Scalars { ID: string; }
      export interface MagentoCart { id: string; }
    `, 'Magento');

    expect([...schema.fields.keys()]).toEqual(['Cart']);
  });

  it('gives the schema the root types of the platform', () => {
    const schema = parsePlatformTypes(`
      export interface ShopifyQueryRoot {
        shop: ShopifyShop;
      }
      export interface ShopifyShop {
        name: string;
      }
    `, 'Shopify', { query: 'QueryRoot', mutation: 'Mutation', subscription: 'Subscription' });

    expect(schema.roots.query).toEqual('QueryRoot');
    expect(schema.fields.get(schema.roots.query).get('shop')).toEqual('Shop');
  });
});
