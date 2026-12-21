import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
} from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { cold } from 'jasmine-marbles';
import {
  of,
  Observable,
  throwError,
} from 'rxjs';

import { DaffDocFactory } from '@daffodil/docs/testing';
import { DaffDoc } from '@daffodil/docs-compiler/contract';

import { DocsResolver } from './docs-resolver.service';
import { DaffioDocsServiceInterface } from '../services/docs-service.interface';
import { DaffioDocsService } from '../services/docs.service';

describe('DocsResolver', () => {
  let resolver: DocsResolver;
  let docsService: DaffioDocsService;
  let router: Router;
  let docFactory: DaffDocFactory;
  let doc: DaffDoc;

  const stubDocService: DaffioDocsServiceInterface = {
    get: <T>(path: string): Observable<T> => of(<T>doc),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
      ],
      providers: [
        { provide: DaffioDocsService, useValue: stubDocService },
      ],
    });

    router = TestBed.inject(Router);
    docsService = TestBed.inject(DaffioDocsService);
    resolver = TestBed.inject(DocsResolver);
    docFactory = TestBed.inject(DaffDocFactory);

    doc = docFactory.create();
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should complete with a doc', () => {
    const expected = cold('(a|)', { a: doc });
    expect(resolver.resolve(<ActivatedRouteSnapshot>{}, <RouterStateSnapshot>{ url: 'my/path' })).toBeObservable(expected);
  });

  it('should request the doc at the URL path, without the query and fragment', () => {
    spyOn(docsService, 'get').and.returnValue(of(doc));

    resolver.resolve(<ActivatedRouteSnapshot>{}, <RouterStateSnapshot>{ url: '/docs/guides/getting-started?tab=api#install' }).subscribe();

    expect(docsService.get).toHaveBeenCalledWith('/docs/guides/getting-started');
  });

  describe('if the doc doesn\'t exist (the doc service errors)', () => {
    beforeEach(() => {
      spyOn(docsService, 'get').and.returnValue(throwError('error'));
      spyOn(router, 'navigate');
    });

    it('should resolve with an empty observable', () => {
      const expected = cold('(|)');
      expect(resolver.resolve(<ActivatedRouteSnapshot>{}, <RouterStateSnapshot>{ url: 'my/path' })).toBeObservable(expected);
    });

    it('should redirect to the 404 page', () => {
      resolver.resolve(<ActivatedRouteSnapshot>{}, <RouterStateSnapshot>{ url: 'my/path' }).subscribe();
      expect(router.navigate).toHaveBeenCalledWith(['/404'], { skipLocationChange: true });
    });
  });
});
