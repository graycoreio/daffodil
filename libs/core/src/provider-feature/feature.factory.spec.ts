import {
  daffMakeProviderFeature,
  daffProviderFeatureProviders,
} from './feature.factory';

describe('@daffodil/core | daffMakeProviderFeature', () => {
  it('should create a feature for the given target with the given providers', () => {
    const providers = [{ provide: 'a', useValue: 1 }];
    const feature = daffMakeProviderFeature('Target', providers);

    expect(feature.ɵtarget).toEqual('Target');
    expect(feature.ɵproviders).toBe(providers);
  });
});

describe('@daffodil/core | daffProviderFeatureProviders', () => {
  it('should flatten the providers of every feature, in order', () => {
    const a = { provide: 'a', useValue: 1 };
    const b = { provide: 'b', useValue: 2 };
    const c = { provide: 'c', useValue: 3 };

    expect(daffProviderFeatureProviders([
      daffMakeProviderFeature('Target', [a, b]),
      daffMakeProviderFeature('Target', [c]),
    ])).toEqual([a, b, c]);
  });

  it('should return an empty list when there are no features', () => {
    expect(daffProviderFeatureProviders([])).toEqual([]);
  });
});
