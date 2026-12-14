import { InjectionToken } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { makeDaffSearchRoutingFeature } from './feature';
import { DAFF_SEARCH_ROUTING_OPTIONS_BUILDER } from './injection-tokens/public_api';
import { provideDaffSearchRouting } from './provider';

describe('@daffodil/search/routing | provideDaffSearchRouting with features', () => {
  const TEST_TOKEN = new InjectionToken<Array<string>>('TEST_TOKEN');

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideDaffSearchRouting(
          makeDaffSearchRoutingFeature([{ provide: TEST_TOKEN, useValue: 'first', multi: true }]),
          makeDaffSearchRoutingFeature([{ provide: TEST_TOKEN, useValue: 'second', multi: true }]),
        ),
      ],
    });
  });

  it('should still provide the search routing options builder', () => {
    expect(TestBed.inject(DAFF_SEARCH_ROUTING_OPTIONS_BUILDER)).toEqual(jasmine.any(Function));
  });

  it('should include the providers of every feature, in order', () => {
    expect(TestBed.inject(TEST_TOKEN)).toEqual(['first', 'second']);
  });
});
