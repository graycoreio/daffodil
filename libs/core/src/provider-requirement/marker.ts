import {
  InjectionToken,
  Provider,
} from '@angular/core';

/**
 * Marks that a provider function has been called in an injector, so that other
 * providers can require it with {@link daffRequireProviders} instead of
 * providing it again themselves.
 *
 * Create one with {@link daffCreateProviderMarker} and register it from the
 * marked provider function with {@link daffProvideMarker}.
 */
export interface DaffProviderMarker {
  /**
   * How the marked provider is called, e.g. `provideDaffProductCompositeState()`.
   * Used in the error message when a requirement is not met.
   */
  readonly name: string;
  /**
   * @docs-private
   */
  readonly ɵtoken: InjectionToken<true>;
}

/**
 * Creates a {@link DaffProviderMarker}.
 *
 * @param name How the marked provider is called, e.g. `provideDaffProductCompositeState()`.
 */
export const daffCreateProviderMarker = (name: string): DaffProviderMarker => ({
  name,
  ɵtoken: new InjectionToken<true>(`DaffProviderMarker(${name})`),
});

/**
 * Registers a {@link DaffProviderMarker} in the current injector.
 * Include this in the providers of the marked provider function.
 */
export const daffProvideMarker = (marker: DaffProviderMarker): Provider => ({
  provide: marker.ɵtoken,
  useValue: true,
});
