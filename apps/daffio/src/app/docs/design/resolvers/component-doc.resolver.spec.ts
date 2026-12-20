import {
  EnvironmentInjector,
  runInInjectionContext,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RedirectCommand,
  RouterStateSnapshot,
  provideRouter,
} from '@angular/router';
import {
  Observable,
  of,
  throwError,
} from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

import { DaffPackageGuideDoc } from '@daffodil/docs-compiler/angular-components/contract';
import { DaffDocType } from '@daffodil/docs-compiler/contract';

import { daffioDocsDesignComponentDocResolver } from './component-doc.resolver';
import { DaffioDocsService } from '../../services/docs.service';

describe('daffioDocsDesignComponentDocResolver', () => {
  let scheduler: TestScheduler;
  let get: jasmine.Spy;

  const resolve = (url: string): Observable<DaffPackageGuideDoc | RedirectCommand> =>
    runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      <Observable<DaffPackageGuideDoc | RedirectCommand>>daffioDocsDesignComponentDocResolver(<ActivatedRouteSnapshot>{}, <RouterStateSnapshot>{ url }));

  beforeEach(() => {
    scheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
    get = jasmine.createSpy('get');

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DaffioDocsService, useValue: { get }},
      ],
    });
  });

  it('should resolve the page doc with one request, since it embeds its API docs', () => {
    const doc: DaffPackageGuideDoc = {
      id: '/docs/design/components/button',
      type: DaffDocType.COMPONENT,
      title: 'Button',
      path: '/docs/design/components/button',
      breadcrumbs: [],
      sourcePath: '/libs/design/button/README.md',
      contents: '<p>Buttons.</p>',
      tableOfContents: [],
      longDescription: 'Buttons.',
      api: {},
    };
    get.and.returnValue(of(doc));

    scheduler.run(({ expectObservable }) => {
      expectObservable(resolve('/docs/design/components/button?tab=api-tab#daffbuttoncomponent')).toBe('(a|)', { a: doc });
    });

    expect(get).toHaveBeenCalledOnceWith('/docs/design/components/button');
  });

  it('should redirect to the 404 page when the doc does not exist', () => {
    get.and.returnValue(throwError(() => new Error('not found')));
    const results: Array<DaffPackageGuideDoc | RedirectCommand> = [];

    resolve('/docs/design/components/missing').subscribe((result) => results.push(result));

    expect(results.length).toEqual(1);
    expect(results[0]).toEqual(jasmine.any(RedirectCommand));
  });
});
