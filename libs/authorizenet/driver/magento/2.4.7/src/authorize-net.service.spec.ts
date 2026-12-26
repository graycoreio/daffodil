import { TestBed } from '@angular/core/testing';
import { TestScheduler } from 'rxjs/testing';

import {
  AuthorizeNetResponse,
  DaffAuthorizeNetCreditCard,
  DaffAuthorizeNetTokenRequest,
  DaffAcceptJsLoadingService,
} from '@daffodil/authorizenet';
import {
  DaffAuthorizeNetConfig,
  DaffAuthorizeNetConfigToken,
  DaffAuthorizeNetPastCCExpirationError,
  DaffAuthorizeNetUnconfiguredError,
} from '@daffodil/authorizenet/driver';
import { MagentoAuthorizeNetPayment } from '@daffodil/authorizenet/driver/magento/2.4.7';

import { DaffMagentoAuthorizeNetService } from './authorize-net.service';

describe('@daffodil/authorizenet/driver/magento | DaffMagentoAuthorizeNetService | when the config is missing', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DaffAuthorizeNetConfigToken,
          useValue: null,
        },
      ],
    });
  });

  it('should throw a DaffAuthorizeNetUnconfiguredError', () => {
    expect(() => TestBed.inject(DaffMagentoAuthorizeNetService))
      .toThrowError(DaffAuthorizeNetUnconfiguredError);
  });
});

describe('@daffodil/authorizenet/driver/magento | DaffMagentoAuthorizeNetService', () => {
  let service: DaffMagentoAuthorizeNetService;
  let testScheduler: TestScheduler;

  let acceptSpy: jasmine.Spy;
  let getAcceptSpy: jasmine.Spy;
  let acceptJsLoaderService: DaffAcceptJsLoadingService;

  let stubCreditCard: DaffAuthorizeNetCreditCard;
  let request: DaffAuthorizeNetTokenRequest;
  let authorizeNetResponse: AuthorizeNetResponse;
  let authorizeNetPayment: MagentoAuthorizeNetPayment;
  let expectedRequestObject;

  const ccNumber = '1243123412341234';
  const ccLast4 = '1234';
  const stubAuthData: DaffAuthorizeNetConfig = {
    apiLoginID: 'apiLoginID',
    clientKey: 'clientKey',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DaffMagentoAuthorizeNetService,
        {
          provide: DaffAuthorizeNetConfigToken,
          useValue: stubAuthData,
        },
      ],
    });

    service = TestBed.inject(DaffMagentoAuthorizeNetService);
    acceptJsLoaderService = TestBed.inject(DaffAcceptJsLoadingService);

    stubCreditCard = {
      cardnumber: ccNumber,
      month: 'month',
      year: 'year',
      securitycode: 'securitycode',
    };

    request = {
      creditCard: stubCreditCard,
    };
    expectedRequestObject = {
      cardData: {
        cardNumber: stubCreditCard.cardnumber,
        cardCode: stubCreditCard.securitycode,
        month: stubCreditCard.month,
        year: stubCreditCard.year,
      },
      authData: {
        clientKey: stubAuthData.clientKey,
        apiLoginID: stubAuthData.apiLoginID,
      },
    };
    authorizeNetResponse = {
      messages: {
        resultCode: 'Success',
        message: [],
      },
      opaqueData: {
        dataValue: 'paymentNonce',
        dataDescriptor: null,
      },
    };
    authorizeNetPayment = {
      code: 'authorizenet_acceptjs',
      authorizenet_acceptjs: {
        cc_last_4: parseInt(ccLast4, 10),
        opaque_data_descriptor: 'COMMON.ACCEPT.INAPP.PAYMENT',
        opaque_data_value: 'paymentNonce',
      },
    };

    acceptSpy = jasmine.createSpy();
    getAcceptSpy = spyOn(acceptJsLoaderService, 'getAccept');
    getAcceptSpy.and.returnValue({ dispatchData: acceptSpy });

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('generateToken | generating a payment token with acceptjs', () => {
    describe('when the request completes successfully', () => {
      beforeEach(() => {
        acceptSpy.and.callFake((_, cb) => cb(authorizeNetResponse));
      });

      it('should return the payment info', () => {
        testScheduler.run(({ expectObservable }) => {
          expectObservable(service.generateToken(request)).toBe('a', { a: authorizeNetPayment });
        });
      });
    });

    describe('when the request completes with an past CC expiration date error', () => {
      let errorResponse;
      let errorMessage: string;
      let errorCode: string;

      beforeEach(() => {
        errorMessage = 'errorMessage';
        errorCode = 'E_WC_08';
        errorResponse = {
          messages: {
            resultCode: 'Error',
            message: [
              {
                code: errorCode,
                text: errorMessage,
              },
            ],
          },
        };
        acceptSpy.and.callFake((_, cb) => cb(errorResponse));
      });

      it('should throw a past CC expiration error', () => {
        const error = new DaffAuthorizeNetPastCCExpirationError(`${errorCode}: ${errorMessage}`);
        testScheduler.run(({ expectObservable }) => {
          expectObservable(service.generateToken(request)).toBe('#', {}, error);
        });
      });
    });
  });
});
