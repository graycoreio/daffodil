import {
  createEnvironmentInjector,
  EnvironmentInjector,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  daffCreateProviderMarker,
  daffProvideMarker,
} from './marker';
import {
  daffMissingProvidersMessage,
  daffRequireProviders,
} from './require';

describe('@daffodil/core | daffRequireProviders', () => {
  const first = daffCreateProviderMarker('provideFirst()');
  const second = daffCreateProviderMarker('provideSecond()');
  let root: EnvironmentInjector;

  beforeEach(() => {
    root = TestBed.inject(EnvironmentInjector);
  });

  describe('with the injector scope', () => {
    it('should not report anything when every required provider is in the same injector', () => {
      expect(() => createEnvironmentInjector([
        daffProvideMarker(first),
        daffProvideMarker(second),
        daffRequireProviders('withThing()', 'injector', first, second),
      ], root)).not.toThrow();
    });

    it('should throw in dev mode, naming every missing provider', () => {
      expect(() => createEnvironmentInjector([
        daffProvideMarker(first),
        daffRequireProviders('withThing()', 'injector', first, second),
      ], root)).toThrowError(daffMissingProvidersMessage('withThing()', 'injector', [second]));
    });

    it('should not count a required provider registered only in a parent injector', () => {
      const parent = createEnvironmentInjector([daffProvideMarker(first)], root);

      expect(() => createEnvironmentInjector([
        daffRequireProviders('withThing()', 'injector', first),
      ], parent)).toThrowError(daffMissingProvidersMessage('withThing()', 'injector', [first]));
    });
  });

  describe('with the ancestors scope', () => {
    it('should count a required provider registered in a parent injector', () => {
      const parent = createEnvironmentInjector([daffProvideMarker(first)], root);

      expect(() => createEnvironmentInjector([
        daffRequireProviders('withThing()', 'ancestors', first),
      ], parent)).not.toThrow();
    });

    it('should throw in dev mode when no injector in the hierarchy has the required provider', () => {
      expect(() => createEnvironmentInjector([
        daffRequireProviders('withThing()', 'ancestors', first),
      ], root)).toThrowError(daffMissingProvidersMessage('withThing()', 'ancestors', [first]));
    });
  });
});
