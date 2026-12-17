import { ActionReducer } from '@ngrx/store';

import {
  DAFF_CART_STORE_FEATURE_KEY,
  DaffCartItemAdd,
  DaffCartItemDelete,
} from '@daffodil/cart/state';
import { DaffState } from '@daffodil/core/state';
import { DAFF_PRODUCT_STORE_FEATURE_KEY } from '@daffodil/product/state';
import {
  DAFF_PERSONALIZATION_BUILT_IN_TYPES,
  DaffPersonalizationOptionType,
  DaffPersonalizationPriceType,
  DaffPersonalizationTypeDefinition,
  DaffPersonalizationTypeMap,
} from '@daffodil/product-personalization';

import {
  daffCartPersonalizationPendingAddMetaReducerFactory,
  DaffCartPersonalizationPendingAddState,
} from './pending-add.meta-reducer';

describe('@daffodil/cart-personalization/state | daffCartPersonalizationPendingAddMetaReducerFactory', () => {
  let typeMap: DaffPersonalizationTypeMap;
  let state: any;
  let inner: jasmine.Spy<ActionReducer<DaffCartPersonalizationPendingAddState>>;
  let reducer: ActionReducer<DaffCartPersonalizationPendingAddState>;

  const fileType: DaffPersonalizationTypeDefinition<any, { url: string; name: string }> = {
    type: 'file',
    isEmpty: (value) => !value?.url,
    validate: () => [],
    priceAdjustment: () => 0,
    toApplied: (option, value) => ({ optionId: option.id, label: option.label, values: [{ id: null, label: value.name }]}),
  };

  const add = (personalization: Array<unknown>, placeholderId = 'placeholder') =>
    new DaffCartItemAdd(<any>{ productId: 'product', qty: 1, personalization }, placeholderId);
  const placeholder = (result: DaffCartPersonalizationPendingAddState) =>
    result[DAFF_CART_STORE_FEATURE_KEY].cartItems.entities['placeholder'];

  beforeEach(() => {
    typeMap = [...DAFF_PERSONALIZATION_BUILT_IN_TYPES, fileType].reduce((acc, definition) => ({ ...acc, [definition.type]: definition }), {});
    state = {
      [DAFF_CART_STORE_FEATURE_KEY]: {
        cart: {},
        order: {},
        cartItems: {
          ids: ['placeholder'],
          entities: {
            placeholder: { id: 'placeholder', product_id: 'product' },
          },
        },
      },
      [DAFF_PRODUCT_STORE_FEATURE_KEY]: {
        products: {
          ids: ['product'],
          entities: {
            product: {
              id: 'product',
              price: 50,
              discount: { amount: 10, percent: 20 },
              personalization: [
                {
                  id: 'engraving',
                  type: DaffPersonalizationOptionType.Text,
                  label: 'Engraving',
                  required: true,
                  sortOrder: 1,
                  multiline: false,
                  price: { amount: 10, type: DaffPersonalizationPriceType.Percent },
                },
                { id: 'upload', type: 'file', label: 'Image', required: false, sortOrder: 2 },
              ],
            },
          },
        },
      },
    };
    inner = jasmine.createSpy('reducer').and.callFake((s) => s);
    reducer = daffCartPersonalizationPendingAddMetaReducerFactory(typeMap)(inner);
  });

  it('should run the wrapped reducer', () => {
    const action = add([]);
    reducer(state, action);

    expect(inner).toHaveBeenCalledWith(state, action);
  });

  it('should build the placeholder\'s personalization from the product\'s options, with labels and surcharges', () => {
    const result = reducer(state, add([{ optionId: 'engraving', type: DaffPersonalizationOptionType.Text, value: 'Ada' }]));

    // 10% of the discounted price of 40
    expect(placeholder(result).personalization).toEqual([{
      optionId: 'engraving',
      label: 'Engraving',
      values: [{ id: null, label: 'Ada', price: 4 }],
    }]);
  });

  it('should use the registered definition of a custom type', () => {
    const result = reducer(state, add([{ optionId: 'upload', type: 'file', value: { url: 'https://example.com/a.png', name: 'a.png' }}]));

    expect(placeholder(result).personalization).toEqual([{
      optionId: 'upload',
      label: 'Image',
      values: [{ id: null, label: 'a.png' }],
    }]);
  });

  describe('when the product is not in state', () => {
    beforeEach(() => {
      delete state[DAFF_PRODUCT_STORE_FEATURE_KEY];
    });

    it('should build the personalization from the input alone', () => {
      const result = reducer(state, add([
        { optionId: 'engraving', type: DaffPersonalizationOptionType.Text, value: 'Ada' },
        { optionId: 'upload', type: 'file', value: { url: 'https://example.com/a.png', name: 'a.png' }},
      ]));

      expect(placeholder(result).personalization).toEqual([
        { optionId: 'engraving', label: '', values: [{ id: null, label: 'Ada' }]},
        { optionId: 'upload', label: '', values: []},
      ]);
    });
  });

  it('should keep the placeholder in the adding state', () => {
    const result = reducer(state, add([]));

    expect(placeholder(result)).toEqual(jasmine.objectContaining({
      product_id: 'product',
      daffState: DaffState.Adding,
      daffTemp: true,
      daffErrors: [],
      personalization: [],
    }));
  });

  it('should ignore adds without a placeholder', () => {
    expect(reducer(state, new DaffCartItemAdd(<any>{ productId: 'product', qty: 1 }))).toBe(state);
  });

  it('should ignore adds whose placeholder is not in state', () => {
    expect(reducer(state, add([], 'missing'))).toBe(state);
  });

  it('should ignore other actions', () => {
    expect(reducer(state, new DaffCartItemDelete('placeholder'))).toBe(state);
  });
});
