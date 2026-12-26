import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  Observable,
  of,
} from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

import { DaffSearchResultCollection } from '@daffodil/search';
import {
  DaffSearchDriverKindedInterface,
  DaffSearchDriverResponse,
} from '@daffodil/search/driver';
import { provideDaffSearchFederatedDrivers } from '@daffodil/search/driver/federated';

import { DaffSearchFederatedDriver } from './search.service';

@Injectable({
  providedIn: 'root',
})
class TestDriver1 implements DaffSearchDriverKindedInterface {
  kind = 'TestDriver1';

  search(query: string) {
    return of({
      collection: {
        testDriver1: [],
      },
      metadata: {},
    });
  }

  incremental(query: string) {
    return of({
      testIncremental1: [],
    });
  }
}

@Injectable({
  providedIn: 'root',
})
class TestDriver2 implements DaffSearchDriverKindedInterface {
  kind = 'TestDriver2';

  search(query: string) {
    return of({
      collection: {
        testDriver2: [],
      },
      metadata: {},
    });
  }

  incremental(query: string) {
    return of({
      testIncremental2: [],
    });
  }
}

describe('@daffodil/search/driver/federated | DaffSearchFederatedDriver', () => {
  let service: DaffSearchFederatedDriver;
  let testScheduler: TestScheduler;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DaffSearchFederatedDriver,
        ...provideDaffSearchFederatedDrivers<TestDriver1 | TestDriver2>(TestDriver1, TestDriver2),
      ],
    });

    service = TestBed.inject(DaffSearchFederatedDriver);

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('search | invoking injected drivers', () => {
    let result: Observable<DaffSearchDriverResponse>;

    beforeEach(() => {
      result = service.search('query');
    });

    it('should invoke and collect the result from the injected drivers', () => {
      testScheduler.run(({ expectObservable }) => {
        expectObservable(result).toBe('(a|)', { a: jasmine.objectContaining({
          collection: {
            testDriver1: jasmine.truthy(),
            testDriver2: jasmine.truthy(),
          },
        }) });
      });
    });
  });

  describe('incremental | invoking injected drivers', () => {
    let result: Observable<DaffSearchResultCollection>;

    beforeEach(() => {
      result = service.incremental('query');
    });

    it('should invoke and collect the result from the injected drivers', () => {
      testScheduler.run(({ expectObservable }) => {
        expectObservable(result).toBe('(a|)', { a: jasmine.objectContaining({
          testIncremental1: jasmine.truthy(),
          testIncremental2: jasmine.truthy(),
        }) });
      });
    });
  });
});
