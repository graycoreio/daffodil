import { TestBed } from '@angular/core/testing';
import {
  Store,
  StoreModule,
  select,
  combineReducers,
  createSelector,
} from '@ngrx/store';
import { TestScheduler } from 'rxjs/testing';

import {
  DaffSearchResult,
  daffSearchTransformResultsToCollection,
} from '@daffodil/search';
import {
  DaffSearchLoad,
  DaffSearchLoadSuccess,
  daffSearchReducers,
  DaffSearchStateRootSlice,
  DAFF_SEARCH_STORE_FEATURE_KEY,
} from '@daffodil/search/state';
import { DaffSearchResultFactory } from '@daffodil/search/testing';

import { getDaffSearchReducersStateSelector } from './search-feature.selector';
import { daffSearchCreateSearchSelectors } from './search.selector';

const { selectSearchFeatureState } = getDaffSearchReducersStateSelector();
const selectSearchState = createSelector(
  selectSearchFeatureState,
  state => state.search,
);

describe('@daffodil/search/state | daffSearchCreateSearchSelectors', () => {
  let store: Store<DaffSearchStateRootSlice>;
  let testScheduler: TestScheduler;

  let searchResultFactory: DaffSearchResultFactory;

  let loading: boolean;
  let errors: string[];
  let mockSearchResults: DaffSearchResult[];

  const {
    selectSearchLoading,
    selectSearchErrors,
    selectSearchResultIds,
    selectRecent,
  } = daffSearchCreateSearchSelectors(selectSearchState);

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({
          [DAFF_SEARCH_STORE_FEATURE_KEY]: combineReducers(daffSearchReducers),
        }),
      ],
    });

    store = TestBed.inject(Store);
    searchResultFactory = TestBed.inject(DaffSearchResultFactory);

    mockSearchResults = searchResultFactory.createMany();
    loading = false;
    errors = [];

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('selectSearchLoading', () => {
    it('should select the loading property of the search state', () => {
      const selector = store.pipe(select(selectSearchLoading));

      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: loading });
      });
    });
  });

  describe('selectSearchErrors', () => {
    it('should select the error property of the search state', () => {
      const selector = store.pipe(select(selectSearchErrors));

      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: errors });
      });
    });
  });

  describe('selectSearchResultIds', () => {
    it('should initially be an empty dictionary', () => {
      const selector = store.pipe(select(selectSearchResultIds));

      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {}});
      });
    });

    describe('when search results have been loaded', () => {
      beforeEach(() => {
        store.dispatch(new DaffSearchLoadSuccess({
          collection: daffSearchTransformResultsToCollection(mockSearchResults),
          metadata: {},
        }));
      });

      it('should select the specified search result collection', () => {
        const selector = store.pipe(select(selectSearchResultIds));

        testScheduler.run(({ expectObservable }) => {
          expectObservable(selector).toBe('a', { a: {
            [mockSearchResults[0].kind]: [mockSearchResults[0].id],
          }});
        });
      });
    });
  });

  describe('selectRecent', () => {
    describe('when there have been no recent search queries', () => {
      it('should be an empty array', () => {
        const selector = store.pipe(select(selectRecent));

        testScheduler.run(({ expectObservable }) => {
          expectObservable(selector).toBe('a', { a: []});
        });
      });
    });

    describe('when there have been recent search queries', () => {
      let query: string;

      beforeEach(() => {
        query = 'query';
        store.dispatch(new DaffSearchLoad(query));
      });

      it('should contain the recent search queries', () => {
        const selector = store.pipe(select(selectRecent));

        testScheduler.run(({ expectObservable }) => {
          expectObservable(selector).toBe('a', { a: jasmine.arrayContaining([query]) });
        });
      });
    });
  });
});
