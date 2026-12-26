import {
  parse,
  type FragmentDefinitionNode,
} from 'graphql';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { findMissingKeyFields } from './check';
import type { KeyFields } from './type-policies';
import {
  DEFAULT_ROOT_TYPES,
  type PlatformSchema,
} from '../graphql/platform-types';

describe('graphql-key-fields | findMissingKeyFields', () => {
  const check = (source: string, schema: PlatformSchema, keyFields: Map<string, KeyFields>) => {
    const { definitions } = parse(source);
    const fragments = new Map(definitions
      .filter((definition): definition is FragmentDefinitionNode => definition.kind === 'FragmentDefinition')
      .map((definition) => [definition.name.value, definition]));
    return findMissingKeyFields(definitions, fragments, schema, keyFields);
  };

  it('finds a selection that leaves out the key fields of its type', () => {
    const source = 'query { cart { shipping_addresses { city } } }';
    const result = check(
      source,
      {
        roots: DEFAULT_ROOT_TYPES,
        fields: new Map([
          ['Query', new Map([['cart', 'Cart']])],
          ['Cart', new Map([['shipping_addresses', 'ShippingCartAddress']])],
        ]),
        possibleTypes: new Map(),
      },
      new Map([['ShippingCartAddress', { alternatives: [['street']]}]]),
    );

    expect(result.missing).toEqual([{
      offset: source.indexOf('shipping_addresses'),
      path: 'Query.cart.shipping_addresses',
      keyFields: 'street',
      types: ['ShippingCartAddress'],
    }]);
  });

  it('accepts key fields that a spread fragment selects', () => {
    const result = check(
      `
        query { cart { shipping_addresses { ...address } } }
        fragment address on ShippingCartAddress { ...street }
        fragment street on ShippingCartAddress { street }
      `,
      {
        roots: DEFAULT_ROOT_TYPES,
        fields: new Map([
          ['Query', new Map([['cart', 'Cart']])],
          ['Cart', new Map([['shipping_addresses', 'ShippingCartAddress']])],
        ]),
        possibleTypes: new Map(),
      },
      new Map([['ShippingCartAddress', { alternatives: [['street']]}]]),
    );

    expect(result.missing).toEqual([]);
  });

  it('checks each object type that an interface can resolve to', () => {
    const result = check(
      'query { route { relative_url ... on CmsPage { title } ... on CategoryTree { uid } } }',
      {
        roots: DEFAULT_ROOT_TYPES,
        fields: new Map([
          ['Query', new Map([['route', 'RoutableInterface']])],
        ]),
        possibleTypes: new Map([['RoutableInterface', ['CmsPage', 'CategoryTree', 'SimpleProduct']]]),
      },
      new Map([
        ['CategoryTree', { alternatives: [['uid']]}],
        ['SimpleProduct', { alternatives: [['uid']]}],
      ]),
    );

    expect(result.missing).toEqual([{
      offset: 8,
      path: 'Query.route',
      keyFields: 'uid',
      types: ['SimpleProduct'],
    }]);
  });

  it('gives an object type the key fields of an interface that it implements', () => {
    const result = check(
      'query { cart { items { quantity } } }',
      {
        roots: DEFAULT_ROOT_TYPES,
        fields: new Map([
          ['Query', new Map([['cart', 'Cart']])],
          ['Cart', new Map([['items', 'CartItemInterface']])],
        ]),
        possibleTypes: new Map([['CartItemInterface', ['SimpleCartItem', 'ConfigurableCartItem']]]),
      },
      new Map([['CartItemInterface', { alternatives: [['uid']]}]]),
    );

    expect(result.missing).toEqual([{
      offset: 15,
      path: 'Query.cart.items',
      keyFields: 'uid',
      types: ['SimpleCartItem', 'ConfigurableCartItem'],
    }]);
  });

  it('accepts any one of the alternatives of a type', () => {
    const schema: PlatformSchema = {
      roots: DEFAULT_ROOT_TYPES,
      fields: new Map([
        ['ConfigurableCartItem', new Map([['configurable_options', 'SelectedConfigurableOption']])],
      ]),
      possibleTypes: new Map(),
    };
    const keyFields = new Map([['SelectedConfigurableOption', { alternatives: [['option_uid', 'value_uid'], ['id', 'value_id']]}]]);

    expect(check('fragment item on ConfigurableCartItem { configurable_options { id value_id } }', schema, keyFields).missing).toEqual([]);
    expect(check('fragment item on ConfigurableCartItem { configurable_options { id option_uid } }', schema, keyFields).missing).toEqual([{
      offset: 40,
      path: 'ConfigurableCartItem.configurable_options',
      keyFields: 'option_uid and value_uid, or id and value_id',
      types: ['SelectedConfigurableOption'],
    }]);
  });

  it('does not check the top level of a fragment', () => {
    const result = check(
      'fragment extras on SimpleProduct { updated_at }',
      {
        roots: DEFAULT_ROOT_TYPES,
        fields: new Map([['SimpleProduct', new Map()]]),
        possibleTypes: new Map(),
      },
      new Map([['SimpleProduct', { alternatives: [['uid']]}]]),
    );

    expect(result.missing).toEqual([]);
  });

  it('does not check a type that always has the same identity', () => {
    const result = check(
      'query { cart { email } }',
      {
        roots: DEFAULT_ROOT_TYPES,
        fields: new Map([['Query', new Map([['cart', 'Cart']])]]),
        possibleTypes: new Map(),
      },
      new Map([['Cart', { alternatives: []}]]),
    );

    expect(result.missing).toEqual([]);
  });

  it('lists what it could not check', () => {
    const result = check(
      'query { storeCredit { balance } cart { ...cart } order { number } }',
      {
        roots: DEFAULT_ROOT_TYPES,
        fields: new Map([['Query', new Map([['cart', 'Cart'], ['order', 'Order']])]]),
        possibleTypes: new Map(),
      },
      new Map([
        ['Cart', { alternatives: [['id']]}],
        ['Order', { alternatives: [], unreadable: true }],
      ]),
    );

    expect(result).toEqual({
      missing: [],
      unknownFields: ['Query.storeCredit'],
      unresolvedSpreads: ['cart'],
      unreadableKeyFields: ['Order'],
    });
  });
});
