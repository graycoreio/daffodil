import { TestBed } from '@angular/core/testing';

import {
  DaffCart,
  DaffCartItemInputType,
} from '@daffodil/cart';
import {
  DAFF_CART_IN_MEMORY_EXTRA_ATTRIBUTES_HOOK,
  DaffInMemoryBackendCartItemsService,
} from '@daffodil/cart/driver/in-memory';
import { DaffCartFactory } from '@daffodil/cart/testing';
import {
  DaffPersonalizedCart,
  DaffPersonalizedCartItemInput,
} from '@daffodil/cart-personalization';
import { DaffInMemoryBackendProductService } from '@daffodil/product/driver/in-memory';
import { DaffProductTestingModule } from '@daffodil/product/testing';
import {
  DaffPersonalizableProduct,
  DaffPersonalizationOptionType,
  DaffPersonalizationPriceType,
} from '@daffodil/product-personalization';

import { provideDaffCartPersonalizationInMemoryDriver } from './provider';

describe('@daffodil/cart-personalization/driver/in-memory | provideDaffCartPersonalizationInMemoryDriver', () => {
  let service: DaffInMemoryBackendCartItemsService;
  let product: DaffPersonalizableProduct;
  let cart: DaffCart;
  let reqInfo;

  const input = (engraving: string): DaffPersonalizedCartItemInput => ({
    type: DaffCartItemInputType.Simple,
    productId: product.id,
    qty: 1,
    personalization: [{ optionId: 'engraving', type: DaffPersonalizationOptionType.Text, value: engraving }],
  });

  const add = (body: DaffPersonalizedCartItemInput): DaffPersonalizedCart => {
    reqInfo.req.body = body;
    return (<any>service.post(reqInfo)).body;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        DaffProductTestingModule,
      ],
      providers: [
        provideDaffCartPersonalizationInMemoryDriver(),
        { provide: DAFF_CART_IN_MEMORY_EXTRA_ATTRIBUTES_HOOK, useValue: () => ({}) },
      ],
    });

    service = TestBed.inject(DaffInMemoryBackendCartItemsService);
    product = <DaffPersonalizableProduct>TestBed.inject(DaffInMemoryBackendProductService).products[0];
    product.personalization = [{
      id: 'engraving',
      type: DaffPersonalizationOptionType.Text,
      label: 'Engraving',
      required: true,
      sortOrder: 1,
      multiline: false,
      price: { amount: 4, type: DaffPersonalizationPriceType.Fixed },
    }];
    cart = { ...TestBed.inject(DaffCartFactory).create(), items: []};
    reqInfo = {
      id: cart.id,
      url: `/api/cart-items/${cart.id}/`,
      resourceUrl: 'api/cart-items/',
      collection: [cart],
      req: { body: {}},
      utils: {
        createResponse$: func => func(),
        getJsonBody: req => req.body,
        findById: (ary, id) => ary.find(e => e.id === id),
      },
    };
  });

  it('should store the applied personalization on the new cart item', () => {
    const result = add(input('Ada'));

    expect(result.items[0].personalization).toEqual([{
      optionId: 'engraving',
      label: 'Engraving',
      values: [{ id: null, label: 'Ada', price: 4 }],
    }]);
  });

  it('should add a new line for a different personalization of the same product', () => {
    add(input('Ada'));
    const result = add(input('Grace'));

    expect(result.items.length).toEqual(2);
  });

  it('should merge an identical personalization of the same product into the existing line', () => {
    add(input('Ada'));
    const result = add(input('Ada'));

    expect(result.items.length).toEqual(1);
    expect(result.items[0].qty).toEqual(2);
  });
});
