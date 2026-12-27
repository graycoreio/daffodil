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
  DaffCartPaymentMethod,
  DaffCartAddress,
} from '@daffodil/cart';
import {
  MagentoCartAddress,
  MagentoSetSelectedPaymentMethodResponse,
  MagentoSetSelectedPaymentMethodWithBillingResponse,
  MagentoSetSelectedPaymentMethodWithBillingAndEmailResponse,
  MagentoGetSelectedPaymentMethodResponse,
  DaffMagentoCartTransformer,
  DaffMagentoCartPaymentTransformer,
  DaffMagentoPaymentMethodInputTransformer,
  DaffMagentoBillingAddressInputTransformer,
  getSelectedPaymentMethod,
  setSelectedPaymentMethod,
  setSelectedPaymentMethodWithBillingAndEmail,
  setSelectedPaymentMethodWithBilling,
} from '@daffodil/cart/driver/magento/2.4.7';
import {
  MagentoCartFactory,
  MagentoSelectedPaymentMethodFactory,
  MagentoCartAddressFactory,
  MagentoCartAddressInputFactory,
} from '@daffodil/cart/driver/magento/2.4.7/testing';
import {
  DaffCartFactory,
  DaffCartAddressFactory,
  DaffCartPaymentFactory,
} from '@daffodil/cart/testing';
import { MAGENTO_POSSIBLE_TYPES } from '@daffodil/driver/magento/2.4.7';
import type {
  MagentoBillingAddressInput,
  MagentoCart,
  MagentoSelectedPaymentMethod,
  MagentoBillingCartAddress,
} from '@daffodil/platform-types-magento/auto';

import { DaffMagentoCartPaymentService } from './cart-payment.service';

describe('@daffodil/cart/driver/magento | DaffMagentoCartPaymentService', () => {
  let service: DaffMagentoCartPaymentService;
  let controller: ApolloTestingController;

  let daffCartFactory: DaffCartFactory;
  let daffCartAddressFactory: DaffCartAddressFactory;
  let daffCartPaymentFactory: DaffCartPaymentFactory;
  let magentoCartFactory: MagentoCartFactory;
  let magentoBillingAddressFactory: MagentoCartAddressFactory;
  let magentoCartAddressInputFactory: MagentoCartAddressInputFactory;
  let magentoPaymentMethodFactory: MagentoSelectedPaymentMethodFactory;

  let magentoCartTransformerSpy;
  let magentoBillingRateTransformerSpy;
  let magentoPaymentMethodInputTransformerSpy;
  let magentoBillingAddressInputTransformerSpy;

  let cartId;
  let email;

  let mockDaffCart: DaffCart;
  let mockDaffCartAddress: DaffCartAddress;
  let mockDaffCartPaymentMethod: DaffCartPaymentMethod;

  let mockMagentoCart: MagentoCart;
  let mockMagentoSelectedPaymentMethod: MagentoSelectedPaymentMethod;
  let mockMagentoBillingAddressInput: MagentoBillingAddressInput;
  let mockMagentoBillingAddress: MagentoCartAddress<MagentoBillingCartAddress>;

  let mockSetSelectedPaymentMethodResponse: MagentoSetSelectedPaymentMethodResponse;
  let mockSetSelectedPaymentMethodWithBillingResponse: MagentoSetSelectedPaymentMethodWithBillingResponse;
  let mockSetSelectedPaymentMethodWithBillingAndEmailResponse: MagentoSetSelectedPaymentMethodWithBillingAndEmailResponse;
  let mockGetSelectedPaymentMethodResponse: MagentoGetSelectedPaymentMethodResponse;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        ApolloTestingModule,
      ],
      providers: [
        DaffMagentoCartPaymentService,
        {
          provide: DaffMagentoCartTransformer,
          useValue: jasmine.createSpyObj('DaffMagentoCartTransformer', ['transform']),
        },
        {
          provide: DaffMagentoCartPaymentTransformer,
          useValue: jasmine.createSpyObj('DaffMagentoCartPaymentTransformer', ['transform']),
        },
        {
          provide: DaffMagentoPaymentMethodInputTransformer,
          useValue: jasmine.createSpyObj('DaffMagentoPaymentMethodInputTransformer', ['transform']),
        },
        {
          provide: DaffMagentoBillingAddressInputTransformer,
          useValue: jasmine.createSpyObj('DaffMagentoBillingAddressInputTransformer', ['transform']),
        },
        {
          provide: APOLLO_TESTING_CACHE,
          useValue: new InMemoryCache({
            possibleTypes: MAGENTO_POSSIBLE_TYPES.possibleTypes,
          }),
        },
      ],
    });

    service = TestBed.inject(DaffMagentoCartPaymentService);
    controller = TestBed.inject(ApolloTestingController);

    daffCartFactory = TestBed.inject(DaffCartFactory);
    daffCartPaymentFactory = TestBed.inject(DaffCartPaymentFactory);
    daffCartAddressFactory = TestBed.inject(DaffCartAddressFactory);
    magentoCartAddressInputFactory = TestBed.inject(MagentoCartAddressInputFactory);
    magentoPaymentMethodFactory = TestBed.inject(MagentoSelectedPaymentMethodFactory);
    magentoCartFactory = TestBed.inject(MagentoCartFactory);

    magentoCartTransformerSpy = TestBed.inject(DaffMagentoCartTransformer);
    magentoBillingRateTransformerSpy = TestBed.inject(DaffMagentoCartPaymentTransformer);
    magentoPaymentMethodInputTransformerSpy = TestBed.inject(DaffMagentoPaymentMethodInputTransformer);
    magentoBillingAddressInputTransformerSpy = TestBed.inject(DaffMagentoBillingAddressInputTransformer);
    magentoBillingAddressFactory = TestBed.inject(MagentoCartAddressFactory);

    mockDaffCart = daffCartFactory.create();
    mockDaffCartAddress = daffCartAddressFactory.create();
    mockDaffCartPaymentMethod = daffCartPaymentFactory.create();
    mockMagentoCart = magentoCartFactory.create();
    mockMagentoSelectedPaymentMethod = magentoPaymentMethodFactory.create();
    mockMagentoBillingAddress = magentoBillingAddressFactory.create();
    mockMagentoBillingAddressInput = {
      address: magentoCartAddressInputFactory.create(),
    };

    cartId = mockDaffCart.id;
    email = mockDaffCartAddress.email;
    mockDaffCart.payment = mockDaffCartPaymentMethod;
    mockDaffCart.billing_address = mockDaffCartAddress;
    mockMagentoCart.billing_address = mockMagentoBillingAddress;
    mockMagentoCart.selected_payment_method = mockMagentoSelectedPaymentMethod;
    mockGetSelectedPaymentMethodResponse = {
      cart: <MagentoCart>{
        __typename: 'Cart',
        selected_payment_method: mockMagentoSelectedPaymentMethod,
      },
    };
    mockSetSelectedPaymentMethodResponse = {
      setPaymentMethodOnCart: {
        __typename: 'SetPaymentMethodOnCartOutput',
        cart: mockMagentoCart,
      },
    };
    mockSetSelectedPaymentMethodWithBillingResponse = {
      setPaymentMethodOnCart: {
        __typename: 'SetPaymentMethodOnCartOutput',
        cart: mockMagentoCart,
      },
      setBillingAddressOnCart: {
        __typename: 'SetBillingAddressOnCartOutput',
        cart: mockMagentoCart,
      },
    };
    mockSetSelectedPaymentMethodWithBillingAndEmailResponse = {
      setPaymentMethodOnCart: {
        __typename: 'SetPaymentMethodOnCartOutput',
        cart: mockMagentoCart,
      },
      setBillingAddressOnCart: {
        __typename: 'SetBillingAddressOnCartOutput',
        cart: mockMagentoCart,
      },
      setGuestEmailOnCart: {
        __typename: 'SetGuestEmailOnCartOutput',
        cart: mockMagentoCart,
      },
    };

    magentoCartTransformerSpy.transform.and.returnValue(mockDaffCart);
    magentoBillingRateTransformerSpy.transform.and.returnValue(mockDaffCartPaymentMethod);
    magentoBillingAddressInputTransformerSpy.transform.withArgs(mockDaffCartAddress).and.returnValue(mockMagentoBillingAddressInput);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('get | getting the selected payment method', () => {
    describe('when the call to the Magento API is unsuccessful', () => {
      it('should throw an Error', done => {
        service.get(cartId).pipe(
          catchError(err => {
            expect(err).toEqual(jasmine.any(Error));
            done();
            return [];
          }),
        ).subscribe();

        const op = controller.expectOne(addTypenameToDocument(getSelectedPaymentMethod([])));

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
    });

    it('should call the transformer with the correct argument', done => {
      service.get(cartId).subscribe(() => {
        expect(magentoBillingRateTransformerSpy.transform).toHaveBeenCalledWith(jasmine.objectContaining(mockMagentoSelectedPaymentMethod));
        done();
      });

      const op = controller.expectOne(addTypenameToDocument(getSelectedPaymentMethod([])));

      op.flush({
        data: mockGetSelectedPaymentMethodResponse,
      });
    });

    it('should return the correct value', done => {
      service.get(cartId).subscribe(result => {
        expect(result).toEqual(jasmine.objectContaining(mockDaffCartPaymentMethod));
        done();
      });

      const op = controller.expectOne(addTypenameToDocument(getSelectedPaymentMethod([])));

      op.flush({
        data: mockGetSelectedPaymentMethodResponse,
      });
    });

    afterEach(() => {
      controller.verify();
    });
  });

  describe('update | updates the cart\'s selected payment method', () => {
    let method;
    let street;

    beforeEach(() => {
      method = 'method';

      mockMagentoSelectedPaymentMethod.code = method;
      mockDaffCartPaymentMethod.method = method;
    });

    describe('when the call to the Magento API is unsuccessful', () => {
      it('should throw an Error', done => {
        service.update(cartId, mockDaffCartPaymentMethod).pipe(
          catchError(err => {
            expect(err).toEqual(jasmine.any(Error));
            done();
            return [];
          }),
        ).subscribe();

        const op = controller.expectOne(addTypenameToDocument(setSelectedPaymentMethod([])));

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
    });

    it('should return the correct value', done => {
      service.update(cartId, mockDaffCartPaymentMethod).subscribe(result => {
        expect(result.payment.method).toEqual(method);
        done();
      });

      const op = controller.expectOne(addTypenameToDocument(setSelectedPaymentMethod([])));

      op.flush({
        data: mockSetSelectedPaymentMethodResponse,
      });
    });

    describe('when a billing address is passed', () => {
      beforeEach(() => {
        street = 'updatedStreet';
        mockMagentoBillingAddress.street = [street];
        mockDaffCartAddress.street = street;
      });

      it('should send the address', done => {
        service.update(cartId, mockDaffCartPaymentMethod, mockDaffCartAddress).subscribe(result => {
          expect(result.payment.method).toEqual(method);
          expect(result.billing_address.street).toEqual(street);
          done();
        });

        const op = controller.expectOne(addTypenameToDocument(setSelectedPaymentMethodWithBillingAndEmail([])));

        op.flush({
          data: mockSetSelectedPaymentMethodWithBillingAndEmailResponse,
        });
      });
    });

    afterEach(() => {
      controller.verify();
    });
  });

  describe('updateWithBilling | updates the cart\'s selected payment method, email, and billing address', () => {
    describe('when the call to the Magento API is successful', () => {
      describe('when the email is included', () => {
        let method;
        let street;
        let newEmail;

        beforeEach(() => {
          street = 'updatedStreet';
          method = 'method';
          newEmail = 'new email';

          mockMagentoBillingAddress.street = [street];
          mockDaffCartAddress.email = newEmail;
          mockDaffCartAddress.street = street;
          mockMagentoSelectedPaymentMethod.code = method;
          mockDaffCartPaymentMethod.method = method;
        });

        it('should return the correct value', done => {
          service.updateWithBilling(cartId, mockDaffCartPaymentMethod, mockDaffCartAddress).subscribe(result => {
            expect(result.billing_address.street).toEqual(street);
            expect(result.billing_address.email).toEqual(newEmail);
            expect(result.payment.method).toEqual(method);
            done();
          });

          const op = controller.expectOne(addTypenameToDocument(setSelectedPaymentMethodWithBillingAndEmail([])));

          op.flush({
            data: mockSetSelectedPaymentMethodWithBillingAndEmailResponse,
          });
        });
      });

      describe('when the email is not included', () => {
        let method;
        let street;

        beforeEach(() => {
          street = 'updatedStreet';
          method = 'method';

          mockDaffCartAddress.email = null;
          mockMagentoBillingAddress.street = [street];
          mockDaffCartAddress.street = street;
          mockMagentoSelectedPaymentMethod.code = method;
          mockDaffCartPaymentMethod.method = method;
        });

        it('should return the correct value', done => {
          service.updateWithBilling(cartId, mockDaffCartPaymentMethod, mockDaffCartAddress).subscribe(result => {
            expect(result.billing_address.street).toEqual(street);
            expect(result.payment.method).toEqual(method);
            done();
          });

          const op = controller.expectOne(addTypenameToDocument(setSelectedPaymentMethodWithBilling([])));

          op.flush({
            data: mockSetSelectedPaymentMethodWithBillingResponse,
          });
        });
      });
    });

    describe('when the call to the Magento API is unsuccessful', () => {
      it('should throw an Error', done => {
        service.updateWithBilling(cartId, mockDaffCartPaymentMethod, mockDaffCartAddress).pipe(
          catchError(err => {
            expect(err).toEqual(jasmine.any(Error));
            done();
            return [];
          }),
        ).subscribe();

        const op = controller.expectOne(addTypenameToDocument(setSelectedPaymentMethodWithBillingAndEmail([])));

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
    });

    afterEach(() => {
      controller.verify();
    });
  });

  describe('remove | removes the cart\'s selected payment method', () => {
    beforeEach(() => {
      mockMagentoCart.selected_payment_method = null;
      mockDaffCart.payment = null;
    });

    describe('when the call to the Magento API is unsuccessful', () => {
      it('should throw an Error', done => {
        service.remove(cartId).pipe(
          catchError(err => {
            expect(err).toEqual(jasmine.any(Error));
            done();
            return [];
          }),
        ).subscribe();

        const op = controller.expectOne(addTypenameToDocument(setSelectedPaymentMethod([])));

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
    });

    it('should return void', done => {
      service.remove(cartId).subscribe(result => {
        expect(result).toBeUndefined();
        done();
      });

      const op = controller.expectOne(addTypenameToDocument(setSelectedPaymentMethod([])));

      op.flush({
        data: mockSetSelectedPaymentMethodResponse,
      });
    });

    afterEach(() => {
      controller.verify();
    });
  });
});
