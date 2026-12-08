import { TestBed } from '@angular/core/testing';
import { InMemoryCache } from '@apollo/client';
import { Apollo } from 'apollo-angular';
import {
  ApolloTestingController,
  ApolloTestingModule,
  APOLLO_TESTING_CACHE,
} from 'apollo-angular/testing';

import { MAGENTO_POSSIBLE_TYPES } from '@daffodil/driver/magento/2.4.7';
import { DaffOrder } from '@daffodil/order';
import {
  getGuestOrders,
  MagentoOrderItemType,
} from '@daffodil/order/driver/magento/2.4.1';
import { MagentoOrderItemFactory } from '@daffodil/order/driver/magento/2.4.1/testing';

import { magentoGuestOrderPersonalizationFragment } from './fragments/public_api';
import { magentoOrderPersonalizationTransformOrder } from './transforms/public_api';

describe('@daffodil/order-personalization/driver/magento | guest order query integration', () => {
  let apollo: Apollo;
  let controller: ApolloTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        ApolloTestingModule,
      ],
      providers: [
        {
          provide: APOLLO_TESTING_CACHE,
          useValue: new InMemoryCache({
            possibleTypes: MAGENTO_POSSIBLE_TYPES.possibleTypes,
          }),
        },
      ],
    });

    apollo = TestBed.inject(Apollo);
    controller = TestBed.inject(ApolloTestingController);
  });

  afterEach(() => {
    controller.verify();
  });

  it('should merge the personalization fragment into the order items', done => {
    const item = {
      ...TestBed.inject(MagentoOrderItemFactory).create(),
      product_type: MagentoOrderItemType.Simple,
      selected_options: [{ __typename: 'OrderItemOption', label: 'Engraving', value: 'Ada' }],
      entered_options: [{ __typename: 'OrderItemOption', label: 'Font', value: 'Script' }],
    };

    apollo.query<any>({
      query: getGuestOrders([magentoGuestOrderPersonalizationFragment]),
      variables: { cartId: 'cartId' },
    }).subscribe((result) => {
      const [magentoItem] = result.data.graycoreGuestOrders.items[0].items;
      const daffOrder = <DaffOrder>{ id: 'order', items: [<any>{ id: null }]};

      expect(magentoItem.selected_options.length).toEqual(1);
      expect(magentoItem.entered_options.length).toEqual(1);
      expect(magentoOrderPersonalizationTransformOrder(daffOrder, result.data.graycoreGuestOrders.items[0]).items[0].personalization).toEqual([
        { optionId: null, label: 'Engraving', values: [{ id: null, label: 'Ada' }]},
        { optionId: null, label: 'Font', values: [{ id: null, label: 'Script' }]},
      ]);
      done();
    });

    controller.expectOne((operation) => operation.operationName === 'MagentoGetGuestOrders').flush({
      data: {
        graycoreGuestOrders: {
          __typename: 'GraycoreGuestOrders',
          items: [{
            __typename: 'GraycoreGuestOrder',
            id: 'order',
            items: [item],
          }],
        },
      },
    });
  });
});
