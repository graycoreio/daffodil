import { importProvidersFrom } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';

import { daffMissingProvidersMessage } from '@daffodil/core';
import {
  provideDaffProductRouting,
  DAFF_PRODUCT_ROUTING_MARKER,
} from '@daffodil/product/routing';
import {
  DAFF_SEARCH_ROUTING_OPTIONS_BUILDER,
  DaffSearchPageResolver,
  provideDaffSearchRouting,
} from '@daffodil/search/routing';
import { DaffSearchProductStateTestingModule } from '@daffodil/search-product/state/testing';

import { DaffSearchProductRoutingCollectionEffects } from './effects/collection-route.effects';
import {
  provideDaffSearchProductRouting,
  withDaffSearchProductRouting,
} from './provider';

[
  { name: 'withDaffSearchProductRouting', providers: () => [provideDaffProductRouting(), provideDaffSearchRouting(withDaffSearchProductRouting())]},
  { name: 'provideDaffSearchProductRouting (deprecated)', providers: () => [provideDaffSearchProductRouting()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/search-product/routing | ${name}`, () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideRouter([]),
          provideStore(),
          provideEffects(),
          importProvidersFrom(DaffSearchProductStateTestingModule),
          ...providers(),
        ],
      });
    });

    it('should provide the collection route effects', () => {
      expect(TestBed.inject(DaffSearchProductRoutingCollectionEffects)).toBeTruthy();
    });

    it('should provide the search routing resolver', () => {
      expect(TestBed.inject(DaffSearchPageResolver)).toBeTruthy();
    });

    it('should provide the search routing options builder', () => {
      expect(TestBed.inject(DAFF_SEARCH_ROUTING_OPTIONS_BUILDER)).toEqual(jasmine.any(Function));
    });
  });
});

describe('@daffodil/search-product/routing | withDaffSearchProductRouting without provideDaffProductRouting', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideStore(),
        provideEffects(),
        importProvidersFrom(DaffSearchProductStateTestingModule),
        provideDaffSearchRouting(withDaffSearchProductRouting()),
      ],
    });
  });

  it('should report that provideDaffProductRouting is required', () => {
    expect(() => TestBed.inject(DAFF_SEARCH_ROUTING_OPTIONS_BUILDER)).toThrowError(
      daffMissingProvidersMessage('withDaffSearchProductRouting()', 'ancestors', [DAFF_PRODUCT_ROUTING_MARKER]),
    );
  });
});
