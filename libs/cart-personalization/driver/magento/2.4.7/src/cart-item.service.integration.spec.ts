import { TestBed } from '@angular/core/testing';
import { InMemoryCache } from '@apollo/client';
import {
  ApolloTestingController,
  ApolloTestingModule,
  APOLLO_TESTING_CACHE,
} from 'apollo-angular/testing';

import { DaffCartItemInputType } from '@daffodil/cart';
import { DaffMagentoCartItemService } from '@daffodil/cart/driver/magento/2.4.7';
import {
  MagentoCartFactory,
  MagentoCartItemFactory,
} from '@daffodil/cart/driver/magento/2.4.7/testing';
import {
  DaffPersonalizedCartItem,
  DaffPersonalizedCartItemInput,
} from '@daffodil/cart-personalization';
import { MAGENTO_POSSIBLE_TYPES } from '@daffodil/driver/magento/2.4.7';
import { DaffPersonalizationOptionType } from '@daffodil/product-personalization';

import { provideDaffCartPersonalizationMagentoDriver } from './provider';

describe('@daffodil/cart-personalization/driver/magento | cart item service integration', () => {
  let service: DaffMagentoCartItemService;
  let controller: ApolloTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        ApolloTestingModule,
      ],
      providers: [
        DaffMagentoCartItemService,
        provideDaffCartPersonalizationMagentoDriver(),
        {
          provide: APOLLO_TESTING_CACHE,
          useValue: new InMemoryCache({
            possibleTypes: MAGENTO_POSSIBLE_TYPES.possibleTypes,
          }),
        },
      ],
    });

    service = TestBed.inject(DaffMagentoCartItemService);
    controller = TestBed.inject(ApolloTestingController);
  });

  afterEach(() => {
    controller.verify();
  });

  it('should send the personalization when adding an item', () => {
    const input: DaffPersonalizedCartItemInput = {
      type: DaffCartItemInputType.Simple,
      productId: 'sku',
      qty: 1,
      personalization: [
        { optionId: 'Y3VzdG9tLW9wdGlvbi8x', type: DaffPersonalizationOptionType.Text, value: 'Ada' },
        { optionId: 'Y3VzdG9tLW9wdGlvbi8y', type: DaffPersonalizationOptionType.Select, value: 'Y3VzdG9tLW9wdGlvbi8yLzE=' },
      ],
    };

    service.add('cartId', input).subscribe();

    const op = controller.expectOne((operation) => operation.operationName === 'MagentoAddCartItem');

    expect(op.operation.variables.input).toEqual({
      sku: 'sku',
      quantity: 1,
      entered_options: [{ uid: 'Y3VzdG9tLW9wdGlvbi8x', value: 'Ada' }],
      selected_options: ['Y3VzdG9tLW9wdGlvbi8yLzE='],
    });
    expect(op.operation.query.loc.source.body).toContain('magentoCartPersonalization');

    op.flush({
      data: {
        addProductsToCart: {
          __typename: 'AddProductsToCartOutput',
          cart: TestBed.inject(MagentoCartFactory).create(),
          user_errors: [],
        },
      },
    });
  });

  it('should load the personalization of the cart items', done => {
    const item = TestBed.inject(MagentoCartItemFactory).create();

    service.list('cartId').subscribe((items) => {
      expect((<DaffPersonalizedCartItem>items[0]).personalization).toEqual([{
        optionId: 'Y3VzdG9tLW9wdGlvbi8x',
        label: 'Engraving',
        values: [{ id: null, label: 'Ada', price: 5 }],
      }]);
      done();
    });

    controller.expectOne((operation) => operation.operationName === 'MagentoListCartItems').flush({
      data: {
        cart: {
          __typename: 'Cart',
          items: [{
            ...item,
            uid: 'item-uid',
            customizable_options: [{
              __typename: 'SelectedCustomizableOption',
              customizable_option_uid: 'Y3VzdG9tLW9wdGlvbi8x',
              label: 'Engraving',
              type: 'field',
              is_required: true,
              sort_order: 1,
              values: [{
                __typename: 'SelectedCustomizableOptionValue',
                customizable_option_value_uid: 'Y3VzdG9tLW9wdGlvbi8x',
                label: '',
                value: 'Ada',
                price: {
                  __typename: 'CartItemSelectedOptionValuePrice',
                  type: 'FIXED',
                  units: '$',
                  value: 5,
                },
              }],
            }],
          }],
        },
      },
    });
  });
});
