import { TestBed } from '@angular/core/testing';
import { InMemoryCache } from '@apollo/client';
import {
  ApolloTestingController,
  ApolloTestingModule,
  APOLLO_TESTING_CACHE,
} from 'apollo-angular/testing';

import { MAGENTO_POSSIBLE_TYPES } from '@daffodil/driver/magento/2.4.7';
import {
  DAFF_MAGENTO_GET_A_PRODUCT_QUERY_NAME,
  DaffMagentoProductService,
} from '@daffodil/product/driver/magento/2.4.7';
import { MagentoProductFactory } from '@daffodil/product/driver/magento/2.4.7/testing';
import {
  DaffPersonalizableProduct,
  DaffPersonalizationOptionType,
  DaffPersonalizationPriceType,
  DaffSelectPersonalizationDisplay,
} from '@daffodil/product-personalization';

import { provideDaffProductPersonalizationMagentoDriver } from './provider';

describe('@daffodil/product-personalization/driver/magento | product service integration', () => {
  let service: DaffMagentoProductService;
  let controller: ApolloTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        ApolloTestingModule,
      ],
      providers: [
        DaffMagentoProductService,
        provideDaffProductPersonalizationMagentoDriver(),
        {
          provide: APOLLO_TESTING_CACHE,
          useValue: new InMemoryCache({
            possibleTypes: MAGENTO_POSSIBLE_TYPES.possibleTypes,
          }),
        },
      ],
    });

    service = TestBed.inject(DaffMagentoProductService);
    controller = TestBed.inject(ApolloTestingController);
  });

  afterEach(() => {
    controller.verify();
  });

  it('should load the product personalization options', done => {
    const product = TestBed.inject(MagentoProductFactory).create();

    service.get(product.sku).subscribe((response) => {
      const loaded = <DaffPersonalizableProduct>response.products[0];

      expect(loaded.personalization).toEqual([
        {
          id: 'Y3VzdG9tLW9wdGlvbi8x',
          type: DaffPersonalizationOptionType.Text,
          label: 'Engraving',
          required: true,
          sortOrder: 1,
          multiline: false,
          maxLength: 12,
          price: { amount: 5, type: DaffPersonalizationPriceType.Fixed },
        },
        {
          id: 'Y3VzdG9tLW9wdGlvbi8y',
          type: DaffPersonalizationOptionType.Select,
          label: 'Font',
          required: false,
          sortOrder: 2,
          display: DaffSelectPersonalizationDisplay.Dropdown,
          values: [
            { id: 'Y3VzdG9tLW9wdGlvbi8yLzE=', label: 'Serif', sortOrder: 1 },
          ],
        },
      ]);
      done();
    });

    const op = controller.expectOne((operation) => operation.operationName === DAFF_MAGENTO_GET_A_PRODUCT_QUERY_NAME);

    op.flush({
      data: {
        products: {
          __typename: 'Products',
          items: [{
            ...product,
            options: [
              {
                __typename: 'CustomizableDropDownOption',
                uid: 'Y3VzdG9tLW9wdGlvbi8y',
                title: 'Font',
                required: false,
                sort_order: 2,
                drop_down_value: [{
                  __typename: 'CustomizableDropDownValue',
                  uid: 'Y3VzdG9tLW9wdGlvbi8yLzE=',
                  title: 'Serif',
                  sort_order: 1,
                  price: 0,
                  price_type: 'FIXED',
                }],
              },
              {
                __typename: 'CustomizableFieldOption',
                uid: 'Y3VzdG9tLW9wdGlvbi8x',
                title: 'Engraving',
                required: true,
                sort_order: 1,
                field_value: {
                  __typename: 'CustomizableFieldValue',
                  uid: 'Y3VzdG9tLW9wdGlvbi8x',
                  price: 5,
                  price_type: 'FIXED',
                  max_characters: 12,
                },
              },
            ],
          }],
        },
      },
    });
  });
});
