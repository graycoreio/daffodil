import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TestScheduler } from 'rxjs/testing';

import {
  DaffCartResolveState,
  DaffCartFacade,
} from '@daffodil/cart/state';
import { DaffCartStateTestingModule } from '@daffodil/cart/state/testing';

import { DaffResolvedCartGuard } from './resolved-cart.guard';
import { daffCartRoutingConfigurationDefault } from '../../config/config';
import { daffCartRoutingResolutionConfigurationDefault } from '../../config/resolution/config';

describe('@daffodil/cart/routing | DaffResolvedCartGuard', () => {
  let service: DaffResolvedCartGuard;
  let facade;
  let router: Router;
  let testScheduler: TestScheduler;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DaffCartStateTestingModule, RouterTestingModule],
    });

    facade = TestBed.inject(DaffCartFacade);
    router = TestBed.inject(Router);

    service = new DaffResolvedCartGuard(
      facade,
      router,
      daffCartRoutingConfigurationDefault,
    );

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('canActivate', () => {
    describe('when the cart has not been resolved', () => {
      beforeEach(() => {
        facade.resolved$.next(DaffCartResolveState.Default);
      });

      it('should not emit', () => {
        testScheduler.run(({ expectObservable }) => {
          expectObservable(service.canActivate()).toBe('-');
        });
      });
    });

    describe('when there is a successfully resolved cart', () => {
      beforeEach(() => {
        facade.resolved$.next(DaffCartResolveState.Succeeded);
      });

      it('should allow activation', () => {
        testScheduler.run(({ expectObservable }) => {
          expectObservable(service.canActivate()).toBe('(a|)', { a: true });
        });
      });
    });

    describe('when there is a failed cart resolution', () => {
      beforeEach(() => {
        facade.resolved$.next(DaffCartResolveState.Failed);
      });

      describe('when the redirect URL is not specified', () => {
        it('should not redirect', () => {
          service = new DaffResolvedCartGuard(facade, router, {
            ...daffCartRoutingConfigurationDefault,
            resolution: {
              ...daffCartRoutingResolutionConfigurationDefault,
              failedResolutionPath: null,
            },
          });

          testScheduler.run(({ expectObservable }) => {
            expectObservable(service.canActivate()).toBe('(a|)', { a: false });
          });
        });
      });

      it('should return a UrlTree to the configured route', () => {
        service = new DaffResolvedCartGuard(facade, router, {
          ...daffCartRoutingConfigurationDefault,
          resolution: {
            ...daffCartRoutingResolutionConfigurationDefault,
            failedResolutionPath: 'some-path',
          },
        });

        testScheduler.run(({ expectObservable }) => {
          expectObservable(service.canActivate()).toBe('(a|)', { a: router.parseUrl('some-path') });
        });
      });
    });
  });
});
