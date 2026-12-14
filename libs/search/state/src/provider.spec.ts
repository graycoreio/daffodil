import {
  importProvidersFrom,
  InjectionToken,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import {
  provideStore,
  Store,
} from '@ngrx/store';

import { DaffSearchTestingDriverModule } from '@daffodil/search/driver/testing';
import {
  DAFF_SEARCH_STATE_CONFIG,
  DAFF_SEARCH_STORE_FEATURE_KEY,
  daffSearchProvideExtraReducers,
  DaffSearchReducersState,
} from '@daffodil/search/state';

import { DaffSearchIncrementalEffects } from './effects/incremental.effects';
import { DaffSearchPageEffects } from './effects/page.effects';
import { makeDaffSearchStateFeature } from './feature';
import {
  provideDaffSearchIncrementalState,
  provideDaffSearchPageState,
  provideDaffSearchState,
  withDaffSearchIncremental,
  withDaffSearchPage,
} from './provider';

describe('@daffodil/search/state | provideDaffSearchState', () => {
  let store: Store<{ [DAFF_SEARCH_STORE_FEATURE_KEY]: DaffSearchReducersState }>;
  let extraReducer: jasmine.Spy;

  beforeEach(() => {
    extraReducer = jasmine.createSpy('extraReducer').and.callFake((state) => state);

    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideDaffSearchState(),
        ...daffSearchProvideExtraReducers(extraReducer),
      ],
    });

    store = TestBed.inject(Store);
  });

  it('should register the search feature state', () => {
    let state: DaffSearchReducersState;
    store.select(DAFF_SEARCH_STORE_FEATURE_KEY).subscribe((s) => state = s);

    expect(state).toBeDefined();
    expect(state.search).toBeDefined();
    expect(state.incremental).toBeDefined();
  });

  it('should compose the extra reducers', () => {
    expect(extraReducer).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything());
  });
});

[
  { name: 'withDaffSearchIncremental', providers: () => [provideDaffSearchState(withDaffSearchIncremental({ incrementalResultLimit: 12 }))]},
  { name: 'provideDaffSearchIncrementalState (deprecated)', providers: () => [provideDaffSearchIncrementalState({ incrementalResultLimit: 12 })]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/search/state | ${name}`, () => {
    let store: Store<{ [DAFF_SEARCH_STORE_FEATURE_KEY]: DaffSearchReducersState }>;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideStore(),
          provideEffects(),
          importProvidersFrom(DaffSearchTestingDriverModule.forRoot()),
          ...providers(),
        ],
      });

      store = TestBed.inject(Store);
    });

    it('should register the search feature state', () => {
      let state: DaffSearchReducersState;
      store.select(DAFF_SEARCH_STORE_FEATURE_KEY).subscribe((s) => state = s);

      expect(state).toBeDefined();
    });

    it('should provide the incremental effects', () => {
      expect(TestBed.inject(DaffSearchIncrementalEffects)).toBeTruthy();
    });

    it('should provide the config', () => {
      expect(TestBed.inject(DAFF_SEARCH_STATE_CONFIG).incrementalResultLimit).toEqual(12);
    });
  });
});

[
  { name: 'withDaffSearchPage', providers: () => [provideDaffSearchState(withDaffSearchPage())]},
  { name: 'provideDaffSearchPageState (deprecated)', providers: () => [provideDaffSearchPageState()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/search/state | ${name}`, () => {
    let store: Store<{ [DAFF_SEARCH_STORE_FEATURE_KEY]: DaffSearchReducersState }>;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideStore(),
          provideEffects(),
          importProvidersFrom(DaffSearchTestingDriverModule.forRoot()),
          ...providers(),
        ],
      });

      store = TestBed.inject(Store);
    });

    it('should register the search feature state', () => {
      let state: DaffSearchReducersState;
      store.select(DAFF_SEARCH_STORE_FEATURE_KEY).subscribe((s) => state = s);

      expect(state).toBeDefined();
    });

    it('should provide the page effects', () => {
      expect(TestBed.inject(DaffSearchPageEffects)).toBeTruthy();
    });
  });
});

describe('@daffodil/search/state | provideDaffSearchState with features', () => {
  const TEST_TOKEN = new InjectionToken<Array<string>>('TEST_TOKEN');

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideDaffSearchState(
          makeDaffSearchStateFeature([{ provide: TEST_TOKEN, useValue: 'first', multi: true }]),
          makeDaffSearchStateFeature([{ provide: TEST_TOKEN, useValue: 'second', multi: true }]),
        ),
      ],
    });
  });

  it('should still register its feature state', () => {
    let state: any;
    TestBed.inject(Store).subscribe((s) => state = s);

    expect(state[DAFF_SEARCH_STORE_FEATURE_KEY]).toBeDefined();
  });

  it('should include the providers of every feature, in order', () => {
    expect(TestBed.inject(TEST_TOKEN)).toEqual(['first', 'second']);
  });
});
