import { parse } from 'graphql';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { findUnknownFields } from './check';
import { DEFAULT_ROOT_TYPES } from '../graphql/platform-types';

describe('graphql-known-fields | findUnknownFields', () => {
  it('finds a field that its type does not have', () => {
    const source = 'query { cart { itemz { uid } email } }';
    const result = findUnknownFields(parse(source).definitions, {
      roots: DEFAULT_ROOT_TYPES,
      fields: new Map([
        ['Query', new Map([['cart', 'Cart']])],
        ['Cart', new Map([['items', 'CartItem'], ['email', undefined]])],
        ['CartItem', new Map([['uid', undefined]])],
      ]),
      possibleTypes: new Map(),
    });

    expect(result).toEqual([{ offset: source.indexOf('itemz'), name: 'Cart.itemz', kind: 'field' }]);
  });

  it('gives the place of the name of a field that has an alias', () => {
    const source = 'query { cart { address: emial } }';
    const result = findUnknownFields(parse(source).definitions, {
      roots: DEFAULT_ROOT_TYPES,
      fields: new Map([
        ['Query', new Map([['cart', 'Cart']])],
        ['Cart', new Map([['email', undefined]])],
      ]),
      possibleTypes: new Map(),
    });

    expect(result).toEqual([{ offset: source.indexOf('emial'), name: 'Cart.emial', kind: 'field' }]);
  });

  it('checks the top level of a fragment and what it selects', () => {
    const source = 'fragment cart on Cart { emial items { uid skuu } }';
    const result = findUnknownFields(parse(source).definitions, {
      roots: DEFAULT_ROOT_TYPES,
      fields: new Map([
        ['Cart', new Map([['items', 'CartItem'], ['email', undefined]])],
        ['CartItem', new Map([['uid', undefined], ['sku', undefined]])],
      ]),
      possibleTypes: new Map(),
    });

    expect(result).toEqual([
      { offset: source.indexOf('emial'), name: 'Cart.emial', kind: 'field' },
      { offset: source.indexOf('skuu'), name: 'CartItem.skuu', kind: 'field' },
    ]);
  });

  it('looks up the fields of an inline fragment on the type that the fragment is on', () => {
    const source = 'query { route { relative_url ... on SimpleProduct { uid } ... on CmsPage { uid } } }';
    const result = findUnknownFields(parse(source).definitions, {
      roots: DEFAULT_ROOT_TYPES,
      fields: new Map([
        ['Query', new Map([['route', 'RoutableInterface']])],
        ['RoutableInterface', new Map([['relative_url', undefined]])],
        ['SimpleProduct', new Map([['relative_url', undefined], ['uid', undefined]])],
        ['CmsPage', new Map([['relative_url', undefined]])],
      ]),
      possibleTypes: new Map([['RoutableInterface', ['SimpleProduct', 'CmsPage']]]),
    });

    expect(result).toEqual([{ offset: source.lastIndexOf('uid'), name: 'CmsPage.uid', kind: 'field' }]);
  });

  it('finds a fragment on a type that the schema does not have, and does not check what it selects', () => {
    const source = 'query { route { ... on SimpelProduct { uid } } } fragment page on CmsPaige { title }';
    const result = findUnknownFields(parse(source).definitions, {
      roots: DEFAULT_ROOT_TYPES,
      fields: new Map([
        ['Query', new Map([['route', 'RoutableInterface']])],
        ['RoutableInterface', new Map()],
      ]),
      possibleTypes: new Map(),
    });

    expect(result).toEqual([
      { offset: source.indexOf('SimpelProduct'), name: 'SimpelProduct', kind: 'type' },
      { offset: source.indexOf('CmsPaige'), name: 'CmsPaige', kind: 'type' },
    ]);
  });

  it('finds a field that is selected on a union', () => {
    const source = 'query { search { __typename title ... on CmsPage { title } } }';
    const result = findUnknownFields(parse(source).definitions, {
      roots: DEFAULT_ROOT_TYPES,
      fields: new Map([
        ['Query', new Map([['search', 'SearchResult']])],
        ['SearchResult', new Map()],
        ['CmsPage', new Map([['title', undefined]])],
      ]),
      possibleTypes: new Map([['SearchResult', ['CmsPage']]]),
    });

    expect(result).toEqual([{ offset: source.indexOf('title'), name: 'SearchResult.title', kind: 'field' }]);
  });

  it('does not follow a fragment that is spread', () => {
    const result = findUnknownFields(parse('query { cart { ...cart } }').definitions, {
      roots: DEFAULT_ROOT_TYPES,
      fields: new Map([
        ['Query', new Map([['cart', 'Cart']])],
        ['Cart', new Map()],
      ]),
      possibleTypes: new Map(),
    });

    expect(result).toEqual([]);
  });
});
