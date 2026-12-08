import { provideHttpClient } from '@angular/common/http';
import {
  importProvidersFrom,
  InjectionToken,
  EnvironmentProviders,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import {
  provideStore,
  Store,
} from '@ngrx/store';

import { DaffAuthTestingDriverModule } from '@daffodil/auth/driver/testing';
import {
  DAFF_AUTH_STATE_CONFIG,
  DAFF_AUTH_STORE_FEATURE_KEY,
  DAFF_AUTH_UNAUTHENTICATED_HOOKS,
  daffAuthProvideExtraReducers,
  DaffAuthFeatureState,
  daffAuthStateDefaultConfig,
} from '@daffodil/auth/state';

import { makeDaffAuthStateFeature } from './feature';
import { provideDaffAuthState } from './provider';

describe('@daffodil/auth/state | provideDaffAuthState', () => {
  let store: Store<{ [DAFF_AUTH_STORE_FEATURE_KEY]: DaffAuthFeatureState }>;
  let extraReducer: jasmine.Spy;

  beforeEach(() => {
    extraReducer = jasmine.createSpy('extraReducer').and.callFake((state) => state);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffAuthTestingDriverModule.forRoot()),
        provideDaffAuthState({ checkInterval: 5 }),
        ...daffAuthProvideExtraReducers(extraReducer),
      ],
    });

    store = TestBed.inject(Store);
  });

  it('should register the auth feature state', () => {
    let state: DaffAuthFeatureState;
    store.select(DAFF_AUTH_STORE_FEATURE_KEY).subscribe((s) => state = s);

    expect(state).toBeDefined();
    expect(state.auth).toBeDefined();
  });

  it('should compose the extra reducers', () => {
    expect(extraReducer).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything());
  });

  it('should provide the unauthenticated hook', () => {
    expect(TestBed.inject(DAFF_AUTH_UNAUTHENTICATED_HOOKS).length).toBeGreaterThan(0);
  });

  it('should merge the passed config with the default', () => {
    expect(TestBed.inject(DAFF_AUTH_STATE_CONFIG).checkInterval).toEqual(5);
  });
});

describe('@daffodil/auth/state | provideDaffAuthState with features', () => {
  const TEST_TOKEN = new InjectionToken<Array<string>>('TEST_TOKEN');
  const first = makeDaffAuthStateFeature([{ provide: TEST_TOKEN, useValue: 'first', multi: true }]);
  const second = makeDaffAuthStateFeature([{ provide: TEST_TOKEN, useValue: 'second', multi: true }]);

  const setup = (authState: EnvironmentProviders) => TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideStore(),
      provideEffects(),
      importProvidersFrom(DaffAuthTestingDriverModule.forRoot()),
      authState,
    ],
  });

  it('should include the providers of every feature, in order, when only features are passed', () => {
    setup(provideDaffAuthState(first, second));

    expect(TestBed.inject(TEST_TOKEN)).toEqual(['first', 'second']);
    expect(TestBed.inject(DAFF_AUTH_STATE_CONFIG)).toEqual(daffAuthStateDefaultConfig);
  });

  it('should apply the config and include the features when both are passed', () => {
    setup(provideDaffAuthState({ checkInterval: 5 }, first, second));

    expect(TestBed.inject(TEST_TOKEN)).toEqual(['first', 'second']);
    expect(TestBed.inject(DAFF_AUTH_STATE_CONFIG).checkInterval).toEqual(5);
  });
});
