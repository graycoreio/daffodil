import {
  daffMakeProviderFeature,
  daffProviderFeatureProviders,
  daffIsProviderFeature,
  daffSplitConfigAndFeatures,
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

describe('@daffodil/core | daffIsProviderFeature', () => {
  it('should be true for a feature', () => {
    expect(daffIsProviderFeature(daffMakeProviderFeature('Target', []))).toBeTrue();
  });

  it('should be false for a config object, undefined, and null', () => {
    expect(daffIsProviderFeature({ some: 'config' })).toBeFalse();
    expect(daffIsProviderFeature(undefined)).toBeFalse();
    expect(daffIsProviderFeature(null)).toBeFalse();
  });
});

describe('@daffodil/core | daffSplitConfigAndFeatures', () => {
  const first = daffMakeProviderFeature('Target', []);
  const second = daffMakeProviderFeature('Target', []);

  it('should treat the first argument as the config when it is not a feature', () => {
    const config = { some: 'config' };

    expect(daffSplitConfigAndFeatures([config, first, second])).toEqual([config, [first, second]]);
  });

  it('should treat every argument as a feature when the first is a feature', () => {
    expect(daffSplitConfigAndFeatures([first, second])).toEqual([undefined, [first, second]]);
  });

  it('should return no config and no features when there are no arguments', () => {
    expect(daffSplitConfigAndFeatures([])).toEqual([undefined, []]);
  });
});
