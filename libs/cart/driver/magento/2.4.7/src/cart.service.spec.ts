import { TestBed } from '@angular/core/testing';
import { InMemoryCache } from '@apollo/client';
import { addTypenameToDocument } from '@apollo/client/utilities';
import {
  ApolloTestingController,
  ApolloTestingModule,
  APOLLO_TESTING_CACHE,
} from 'apollo-angular/testing';
import { GraphQLError } from 'graphql';
import {
  catchError,
  of,
} from 'rxjs';

import {
  DaffCart,
  DaffCartItem,
} from '@daffodil/cart';
import {
  DaffCartDriverErrorCodes,
  DaffCartItemDriver,
  DaffCartNotFoundError,
  DaffProductOutOfStockError,
} from '@daffodil/cart/driver';
import {
  MagentoGetCartResponse,
  MagentoCreateCartResponse,
  DaffMagentoCartTransformer,
  createCart,
  getCart,
  magentoMergeCartsMutation,
  MagentoMergeCartsResponse,
} from '@daffodil/cart/driver/magento/2.4.7';
import {
  MagentoCartFactory,
  MagentoCartItemFactory,
} from '@daffodil/cart/driver/magento/2.4.7/testing';
import {
  DaffCartFactory,
  DaffCartItemFactory,
} from '@daffodil/cart/testing';
import { MAGENTO_POSSIBLE_TYPES } from '@daffodil/driver/magento/2.4.7';
import type {
  MagentoCart,
  MagentoCartItemInterface,
} from '@daffodil/platform-types-magento/auto';

import { DaffMagentoCartService } from './cart.service';

describe('@daffodil/cart/driver/magento | DaffMagentoCartService', () => {
  let service: DaffMagentoCartService;
  let controller: ApolloTestingController;

  let daffCartFactory: DaffCartFactory;
  let magentoCartFactory: MagentoCartFactory;
  let magentoCartItemFactory: MagentoCartItemFactory;
  let daffCartItemFactory: DaffCartItemFactory;

  let magentoCartTransformerSpy;
  let magentoCartItemSpy;

  let cartId;
  let mockDaffCart: DaffCart;
  let mockMagentoCart: MagentoCart;
  let mockMagentoCartItem: MagentoCartItemInterface;
  let mockDaffCartItem: DaffCartItem;
  let mockCartResponse: MagentoGetCartResponse;
  let mockCreateCartResponse: MagentoCreateCartResponse;
  let mockMergeCartsResponse: MagentoMergeCartsResponse;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        ApolloTestingModule,
      ],
      providers: [
        DaffMagentoCartService,
        {
          provide: DaffMagentoCartTransformer,
          useValue: jasmine.createSpyObj('DaffMagentoCartTransformer', ['transform']),
        },
        {
          provide: DaffCartItemDriver,
          useValue: jasmine.createSpyObj('DaffCartItemDriver', ['delete', 'list']),
        },
        {
          provide: APOLLO_TESTING_CACHE,
          useValue: new InMemoryCache({
            possibleTypes: MAGENTO_POSSIBLE_TYPES.possibleTypes,
          }),
        },
      ],
    });

    service = TestBed.inject(DaffMagentoCartService);
    controller = TestBed.inject(ApolloTestingController);

    magentoCartTransformerSpy = TestBed.inject(DaffMagentoCartTransformer);
    magentoCartItemSpy = TestBed.inject(DaffCartItemDriver);

    daffCartFactory = TestBed.inject(DaffCartFactory);
    magentoCartFactory = TestBed.inject(MagentoCartFactory);
    magentoCartItemFactory = TestBed.inject(MagentoCartItemFactory);
    daffCartItemFactory = TestBed.inject(DaffCartItemFactory);

    mockDaffCart = daffCartFactory.create();
    mockMagentoCart = magentoCartFactory.create();
    mockMagentoCartItem = magentoCartItemFactory.create();
    mockDaffCartItem = daffCartItemFactory.create();

    mockMagentoCartItem.id = mockDaffCartItem.id;
    cartId = mockDaffCart.id;
    mockMagentoCart.items = [mockMagentoCartItem];
    mockDaffCart.items = [mockDaffCartItem];
    mockCreateCartResponse = {
      createEmptyCart: cartId,
    };
    mockCartResponse = {
      cart: mockMagentoCart,
    };
    mockMergeCartsResponse = {
      mergeCarts: mockMagentoCart,
    };

    magentoCartTransformerSpy.transform.and.returnValue(mockDaffCart);
    magentoCartItemSpy.list.and.returnValue(of(mockDaffCart.items));
    magentoCartItemSpy.delete.and.callFake((_, itemId) => of({
      ...mockDaffCart,
      items: mockDaffCart.items.filter(({ id }) => id !== itemId),
    }));
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('get | getting a single cart', () => {
    it('should call the transformer with the correct argument', done => {
      service.get(cartId).subscribe(() => {
        expect(magentoCartTransformerSpy.transform).toHaveBeenCalledWith(mockCartResponse.cart);
        done();
      });

      const op = controller.expectOne(addTypenameToDocument(getCart([])));

      op.flush({
        data: mockCartResponse,
      });
    });

    it('should return the correct value', done => {
      service.get(cartId).subscribe(result => {
        expect(result.response).toEqual(jasmine.objectContaining(mockDaffCart));
        done();
      });

      const op = controller.expectOne(addTypenameToDocument(getCart([])));

      op.flush({
        data: mockCartResponse,
      });
    });

    describe('when there are graphQL errors', () => {
      describe('and some of the errors are unrecoverable', () => {
        it('should throw the first unrecoverable error', done => {
          service.get(cartId).pipe(
            catchError((err) => {
              expect(err).toEqual(jasmine.any(DaffCartNotFoundError));
              done();
              return of();
            }),
          ).subscribe(result => {
            fail('get should throw, not emit');
          });

          const op = controller.expectOne(addTypenameToDocument(getCart([])));

          op.flush({
            errors: [new GraphQLError(
              'Can\'t find a cart with that ID.',
              null,
              null,
              null,
              null,
              null,
              { category: 'graphql-no-such-entity' },
            ), new GraphQLError(
              'Some of the products are out of stock.',
              null,
              null,
              null,
              null,
              null,
              { category: 'graphql-no-such-entity' },
            )],
          });
        });
      });

      describe('and all of the errors are recoverable', () => {
        it('should return those errors', done => {
          service.get(cartId).subscribe(result => {
            expect(result.errors).toContain(jasmine.any(DaffProductOutOfStockError));
            done();
          });

          const op = controller.expectOne(addTypenameToDocument(getCart([])));

          op.flush({
            errors: [
              new GraphQLError(
                'Some of the products are out of stock.',
                null,
                null,
                null,
                null,
                null,
                { category: 'graphql-no-such-entity' },
              ),
            ],
          });
        });

        it('should should set out of stock errors as recoverable', done => {
          service.get(cartId).subscribe(result => {
            expect(result.errors.find(error => error.code === DaffCartDriverErrorCodes.PRODUCT_OUT_OF_STOCK).recoverable).toBeTrue();
            done();
          });

          const op = controller.expectOne(addTypenameToDocument(getCart([])));

          op.flush({
            errors: [
              new GraphQLError(
                'Some of the products are out of stock.',
                null,
                null,
                null,
                null,
                null,
                { category: 'graphql-no-such-entity' },
              ),
            ],
          });
        });
      });
    });

    afterEach(() => {
      controller.verify();
    });
  });

  describe('clear | remove all items from the cart', () => {
    it('should make a delete cart item request for every item in the cart', done => {
      spyOn(service, 'get').and.returnValue(of({
        response: mockDaffCart,
        errors: [],
      }));
      service.clear(cartId).subscribe(() => {
        mockDaffCart.items.forEach(item => {
          expect(magentoCartItemSpy.delete).toHaveBeenCalledWith(cartId, item.id);
        });
        done();
      });
    });

    it('should return the cart from the get cart call', done => {
      spyOn(service, 'get').and.returnValue(of({
        response: mockDaffCart,
        errors: [],
      }));
      service.clear(cartId).subscribe(result => {
        expect(result).toEqual(mockDaffCart);
        done();
      });
    });
  });

  describe('create | creates the cart', () => {
    describe('when there are graphQL errors', () => {
      it('should throw the error', done => {
        service.create().pipe(
          catchError((err) => {
            expect(err).toEqual(jasmine.any(DaffCartNotFoundError));
            done();
            return of();
          }),
        ).subscribe(result => {
          fail('create should throw, not emit');
        });

        const op = controller.expectOne(addTypenameToDocument(createCart));

        op.flush({
          errors: [new GraphQLError(
            'Can\'t find a cart with that ID.',
            null,
            null,
            null,
            null,
            null,
            { category: 'graphql-no-such-entity' },
          )],
        });
      });
    });

    it('should return an observable with the cart ID', done => {
      service.create().subscribe(result => {
        expect(result.id).toEqual(cartId);
        done();
      });

      const op = controller.expectOne(createCart);

      op.flush({
        data: mockCreateCartResponse,
      });
    });

    afterEach(() => {
      controller.verify();
    });
  });

  describe('merge', () => {
    let customerCartId: DaffCart['id'];

    beforeEach(() => {
      customerCartId = 'customerCartId';
    });

    it('should return the correct value', done => {
      service.merge(cartId, customerCartId).subscribe(result => {
        expect(result.response).toEqual(jasmine.objectContaining(mockDaffCart));
        done();
      });

      const op = controller.expectOne(addTypenameToDocument(magentoMergeCartsMutation([])));

      op.flush({
        data: mockMergeCartsResponse,
      });
    });

    describe('when there are graphQL errors', () => {
      describe('and some of the errors are unrecoverable', () => {
        it('should throw the first unrecoverable error', done => {
          service.merge(cartId, customerCartId).pipe(
            catchError((err) => {
              expect(err).toEqual(jasmine.any(DaffCartNotFoundError));
              done();
              return of();
            }),
          ).subscribe(result => {
            fail('get should throw, not emit');
          });

          const op = controller.expectOne(addTypenameToDocument(magentoMergeCartsMutation([])));

          op.flush({
            errors: [new GraphQLError(
              'Can\'t find a cart with that ID.',
              null,
              null,
              null,
              null,
              null,
              { category: 'graphql-no-such-entity' },
            ), new GraphQLError(
              'Some of the products are out of stock.',
              null,
              null,
              null,
              null,
              null,
              { category: 'graphql-no-such-entity' },
            )],
          });
        });
      });

      describe('and all of the errors are recoverable', () => {
        it('should return those errors', done => {
          service.merge(cartId, customerCartId).subscribe(result => {
            expect(result.errors).toContain(jasmine.any(DaffProductOutOfStockError));
            done();
          });

          const op = controller.expectOne(addTypenameToDocument(magentoMergeCartsMutation([])));

          op.flush({
            errors: [
              new GraphQLError(
                'Some of the products are out of stock.',
                null,
                null,
                null,
                null,
                null,
                { category: 'graphql-no-such-entity' },
              ),
            ],
          });
        });

        it('should should set out of stock errors as recoverable', done => {
          service.merge(cartId, customerCartId).subscribe(result => {
            expect(result.errors.find(error => error.code === DaffCartDriverErrorCodes.PRODUCT_OUT_OF_STOCK).recoverable).toBeTrue();
            done();
          });

          const op = controller.expectOne(addTypenameToDocument(magentoMergeCartsMutation([])));

          op.flush({
            errors: [
              new GraphQLError(
                'Some of the products are out of stock.',
                null,
                null,
                null,
                null,
                null,
                { category: 'graphql-no-such-entity' },
              ),
            ],
          });
        });
      });
    });

    afterEach(() => {
      controller.verify();
    });
  });
});
