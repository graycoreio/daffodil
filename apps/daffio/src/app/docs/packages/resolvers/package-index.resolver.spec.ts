import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlSegment,
} from '@angular/router';
import {
  Observable,
  of,
  throwError,
} from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

import { DaffDocsNavList } from '@daffodil/docs-compiler/contract';

import { daffioDocsPackageIndexResolver } from './package-index.resolver';
import {
  DaffioAssetFetchService,
  DaffioAssetFetchServiceInterface,
} from '../../../core/assets/fetch/service.interface';
import { provideDaffioDocsPath } from '../../services/docs-path.token';

describe('daffioDocsPackageIndexResolver', () => {
  let fetchService: jasmine.SpyObj<DaffioAssetFetchServiceInterface>;
  let testScheduler: TestScheduler;

  const resolve = (...segments: Array<string>): Observable<DaffDocsNavList | null> => {
    const route = new ActivatedRouteSnapshot();
    route.url = segments.map((segment) => new UrlSegment(segment, {}));

    return <Observable<DaffDocsNavList | null>>TestBed.runInInjectionContext(
      () => daffioDocsPackageIndexResolver(route, <RouterStateSnapshot>{ url: `/docs/packages/${segments.join('/')}` }),
    );
  };

  beforeEach(() => {
    fetchService = jasmine.createSpyObj('DaffioAssetFetchService', ['fetch']);

    TestBed.configureTestingModule({
      providers: [
        { provide: DaffioAssetFetchService, useValue: fetchService },
        provideDaffioDocsPath('/assets'),
      ],
    });

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('should resolve the index of the package of the page', () => {
    const index: DaffDocsNavList = {
      id: 'cart',
      title: '@daffodil/cart',
      children: [
        { id: '', title: 'Overview', path: '/docs/packages/cart', children: []},
        { id: 'state', title: 'State', path: '/docs/packages/cart/state', children: []},
      ],
    };
    fetchService.fetch.and.returnValue(of(index));

    testScheduler.run(({ expectObservable }) => {
      expectObservable(resolve('cart', 'state')).toBe('(a|)', { a: index });
    });
    expect(fetchService.fetch).toHaveBeenCalledWith('/assets/docs/packages/cart/index.json', '/docs/packages/cart/index');
  });

  it('should resolve null for a package that has no index', () => {
    fetchService.fetch.and.returnValue(throwError(() => new Error('Not found')));

    testScheduler.run(({ expectObservable }) => {
      expectObservable(resolve('not-a-package')).toBe('(a|)', { a: null });
    });
  });
});
