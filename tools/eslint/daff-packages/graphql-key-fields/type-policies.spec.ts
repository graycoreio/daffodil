import {
  describe,
  expect,
  it,
} from 'vitest';

import { parseKeyFields } from './type-policies';

describe('graphql-key-fields | parseKeyFields', () => {
  it('reads a list of key fields', () => {
    const keyFields = parseKeyFields(`
      export default {
        AvailableShippingMethod: { keyFields: ['carrier_code', 'method_code'] },
      };
    `);

    expect(keyFields.get('AvailableShippingMethod')).toEqual({ alternatives: [['carrier_code', 'method_code']]});
  });

  it('reads no key fields from a function that takes nothing', () => {
    const keyFields = parseKeyFields(`
      export default {
        Cart: { keyFields: () => 'Cart' },
      };
    `);

    expect(keyFields.get('Cart')).toEqual({ alternatives: []});
  });

  it('reads the fields that a function destructures', () => {
    const keyFields = parseKeyFields(`
      export default {
        Wishlist: { keyFields: ({ id }) => \`CustomerWishlist:\${id}\` },
      };
    `);

    expect(keyFields.get('Wishlist')).toEqual({ alternatives: [['id']]});
  });

  it('reads each list that a function can return as an alternative', () => {
    const keyFields = parseKeyFields(`
      export default {
        SelectedConfigurableOption: {
          keyFields: fields => fields.configurable_product_option_uid
            ? ['configurable_product_option_uid', 'configurable_product_option_value_uid']
            : ['id', 'value_id'],
        },
      };
    `);

    expect(keyFields.get('SelectedConfigurableOption')).toEqual({
      alternatives: [
        ['configurable_product_option_uid', 'configurable_product_option_value_uid'],
        ['id', 'value_id'],
      ],
    });
  });

  it('marks a function that it cannot read', () => {
    const keyFields = parseKeyFields(`
      export default {
        Order: { keyFields: (order) => order.number },
      };
    `);

    expect(keyFields.get('Order')).toEqual({ alternatives: [], unreadable: true });
  });

  it('leaves out the types that have no key fields', () => {
    const keyFields = parseKeyFields(`
      export default {
        Currency: { merge: true },
        StoreConfig: { keyFields: ['store_code'] },
      };
    `);

    expect([...keyFields.keys()]).toEqual(['StoreConfig']);
  });
});
