import { TestBed } from '@angular/core/testing';
import { InMemoryCache } from '@apollo/client';
import { addTypenameToDocument } from '@apollo/client/utilities';
import {
  ApolloTestingController,
  ApolloTestingModule,
  APOLLO_TESTING_CACHE,
} from 'apollo-angular/testing';
import { GraphQLError } from 'graphql';
import { catchError } from 'rxjs/operators';

import {
  DaffCart,
  DaffCartAddress,
} from '@daffodil/cart';
import { DaffCartDriverErrorCodes } from '@daffodil/cart/driver';
import {
  MagentoUpdateAddressResponse,
  MagentoUpdateAddressWithEmailResponse,
  DaffMagentoCartTransformer,
  DaffMagentoCartAddressInputTransformer,
  MagentoCartAddress,
  updateAddress,
  updateAddressWithEmail,
} from '@daffodil/cart/driver/magento/2.4.7';
import {
  MagentoCartFactory,
  MagentoCartAddressFactory,
  MagentoCartAddressInputFactory,
  MagentoShippingAddressFactory,
} from '@daffodil/cart/driver/magento/2.4.7/testing';
import {
  DaffCartFactory,
  DaffCartAddressFactory,
} from '@daffodil/cart/testing';
import { DaffError } from '@daffodil/core';
import { MAGENTO_POSSIBLE_TYPES } from '@daffodil/driver/magento/2.4.7';
import type {
  MagentoCart,
  MagentoShippingAddressInput,
  MagentoShippingCartAddress,
} from '@daffodil/platform-types-magento/auto';

import { DaffMagentoCartAddressService } from './cart-address.service';

describe('@daffodil/cart/driver/magento | DaffMagentoCartAddressService', () => {
  let service: DaffMagentoCartAddressService;
  let controller: ApolloTestingController;

  let daffCartFactory: DaffCartFactory;
  let magentoCartFactory: MagentoCartFactory;
  let magentoShippingAddressFactory: MagentoShippingAddressFactory;
  let daffCartAddressFactory: DaffCartAddressFactory;
  let magentoCartAddressInputFactory: MagentoCartAddressInputFactory;

  let magentoCartTransformerSpy;
  let magentoCartAddressInputTransformerSpy;

  let cartId;
  let email;
  let mockDaffCart: DaffCart;
  let mockMagentoCart: MagentoCart;
  let mockMagentoShippingAddress: MagentoCartAddress<MagentoShippingCartAddress>;
  let mockDaffCartAddress: DaffCartAddress;
  let mockMagentoShippingAddressInput: MagentoShippingAddressInput;
  let mockUpdateAddressResponse: MagentoUpdateAddressResponse;
  let mockUpdateAddressWithEmailResponse: MagentoUpdateAddressWithEmailResponse;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        ApolloTestingModule,
      ],
      providers: [
        DaffMagentoCartAddressService,
        {
          provide: DaffMagentoCartTransformer,
          useValue: jasmine.createSpyObj('DaffMagentoCartTransformer', ['transform']),
        },
        {
          provide: DaffMagentoCartAddressInputTransformer,
          useValue: jasmine.createSpyObj('DaffMagentoCartAddressInputTransformer', ['transform']),
        },
        {
          provide: APOLLO_TESTING_CACHE,
          useValue: new InMemoryCache({
            possibleTypes: MAGENTO_POSSIBLE_TYPES.possibleTypes,
          }),
        },
      ],
    });

    service = TestBed.inject(DaffMagentoCartAddressService);
    controller = TestBed.inject(ApolloTestingController);

    magentoCartTransformerSpy = TestBed.inject(DaffMagentoCartTransformer);
    magentoCartAddressInputTransformerSpy = TestBed.inject(DaffMagentoCartAddressInputTransformer);

    daffCartFactory = TestBed.inject(DaffCartFactory);
    magentoCartFactory = TestBed.inject(MagentoCartFactory);
    daffCartAddressFactory = TestBed.inject(DaffCartAddressFactory);
    magentoShippingAddressFactory = TestBed.inject(MagentoShippingAddressFactory);
    magentoCartAddressInputFactory = TestBed.inject(MagentoCartAddressInputFactory);

    mockDaffCart = daffCartFactory.create();
    mockMagentoCart = magentoCartFactory.create();
    mockMagentoShippingAddress = magentoShippingAddressFactory.create();
    magentoShippingAddressFactory = TestBed.inject(MagentoShippingAddressFactory);
    mockDaffCartAddress = daffCartAddressFactory.create();
    mockMagentoShippingAddressInput = {
      address: magentoCartAddressInputFactory.create(),
    };

    cartId = mockDaffCart.id;
    email = mockMagentoShippingAddress.email;
    mockMagentoCart.email = email;
    mockMagentoCart.billing_address = TestBed.inject(MagentoCartAddressFactory).create({ email });
    mockMagentoCart.shipping_addresses = [mockMagentoShippingAddress];
    mockDaffCartAddress.email = email;
    mockDaffCart.billing_address = mockDaffCartAddress;
    mockDaffCart.shipping_address = mockDaffCartAddress;
    mockUpdateAddressResponse = {
      setBillingAddressOnCart: {
        __typename: 'SetBillingAddressOnCartOutput',
        cart: <MagentoCart>{
          __typename: 'Cart',
          id: cartId,
        },
      },
      setShippingAddressesOnCart: {
        __typename: 'SetShippingAddressesOnCartOutput',
        cart: mockMagentoCart,
      },
    };
    mockUpdateAddressWithEmailResponse = {
      setBillingAddressOnCart: {
        __typename: 'SetBillingAddressOnCartOutput',
        cart: <MagentoCart>{
          __typename: 'Cart',
          id: cartId,
        },
      },
      setShippingAddressesOnCart: {
        __typename: 'SetShippingAddressesOnCartOutput',
        cart: <MagentoCart>{
          __typename: 'Cart',
          id: cartId,
        },
      },
      setGuestEmailOnCart: {
        __typename: 'SetGuestEmailOnCartOutput',
        cart: mockMagentoCart,
      },
    };

    magentoCartTransformerSpy.transform.and.returnValue(mockDaffCart);
    magentoCartAddressInputTransformerSpy.transform.withArgs(mockDaffCartAddress).and.returnValue(mockMagentoShippingAddressInput);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('update | updates the cart\'s email, billing, and shipping address', () => {
    describe('when the call to the Magento API is successful', () => {
      describe('when the email is included', () => {
        let street;

        beforeEach(() => {
          street = 'updatedStreet';

          mockMagentoShippingAddress.street = [street];
          mockDaffCartAddress.street = street;
        });

        describe('and when the cart address ID is set', () => {
          let id: string;

          beforeEach(() => {
            id = '5';
            mockDaffCartAddress.id = id;
          });

          it('should set the addressId variable', done => {
            service.update(cartId, mockDaffCartAddress).subscribe(result => {
              done();
            });

            const op = controller.expectOne(addTypenameToDocument(updateAddressWithEmail([])));
            expect(op.operation.variables.addressId).toEqual(Number(id));

            op.flush({
              data: mockUpdateAddressWithEmailResponse,
            });
          });
        });

        it('should return the correct value', done => {
          service.update(cartId, mockDaffCartAddress).subscribe(result => {
            expect(result.billing_address.street).toEqual(street);
            expect(result.shipping_address.street).toEqual(street);
            expect(result.billing_address.email).toEqual(email);
            expect(result.shipping_address.email).toEqual(email);
            done();
          });

          const op = controller.expectOne(addTypenameToDocument(updateAddressWithEmail([])));

          op.flush({
            data: mockUpdateAddressWithEmailResponse,
          });
        });
      });

      describe('when the email is not included', () => {
        let street;

        beforeEach(() => {
          street = 'updatedStreet';

          mockMagentoShippingAddress.street = [street];
          mockDaffCartAddress.street = street;
          mockDaffCartAddress.email = null;
        });

        describe('and when the cart address ID is set', () => {
          let id: string;

          beforeEach(() => {
            id = '5';
            mockDaffCartAddress.id = id;
          });

          it('should set the addressId variable', done => {
            service.update(cartId, mockDaffCartAddress).subscribe(result => {
              done();
            });

            const op = controller.expectOne(addTypenameToDocument(updateAddress([])));
            expect(op.operation.variables.addressId).toEqual(Number(id));

            op.flush({
              data: mockUpdateAddressWithEmailResponse,
            });
          });
        });

        it('should return the correct value', done => {
          service.update(cartId, mockDaffCartAddress).subscribe(result => {
            expect(result.billing_address.street).toEqual(street);
            expect(result.shipping_address.street).toEqual(street);
            done();
          });

          const op = controller.expectOne(addTypenameToDocument(updateAddress([])));

          op.flush({
            data: mockUpdateAddressResponse,
          });
        });
      });
    });

    describe('when the call to the Magento API is unsuccessful', () => {
      it('should throw an Error', done => {
        service.update(cartId, mockDaffCartAddress).pipe(
          catchError(err => {
            expect(err).toEqual(jasmine.any(Error));
            done();
            return [];
          }),
        ).subscribe();

        const op = controller.expectOne(addTypenameToDocument(updateAddressWithEmail([])));

        op.graphqlErrors([new GraphQLError(
          'Can\'t find a cart with that ID.',
          null,
          null,
          null,
          null,
          null,
          { category: 'graphql-no-such-entity' },
        )]);
      });

      describe('because the email is invalid', () => {
        it('should throw an invalid email error', done => {
          service.update(cartId, mockDaffCartAddress).pipe(
            catchError((err: DaffError) => {
              expect(err.code).toEqual(DaffCartDriverErrorCodes.INVALID_EMAIL);
              done();
              return [];
            }),
          ).subscribe();

          const op = controller.expectOne(addTypenameToDocument(updateAddressWithEmail([])));

          op.graphqlErrors([new GraphQLError(
            'Invalid email format',
            null,
            null,
            null,
            null,
            null,
            { category: 'graphql-input' },
          )]);
        });
      });
    });

    afterEach(() => {
      controller.verify();
    });
  });
});
