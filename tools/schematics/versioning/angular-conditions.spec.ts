import {
  daffVersioningAngularBuildVersion,
  daffVersioningAngularDefaultConditions,
  daffVersioningAngularAppliesConditions,
} from './angular-conditions';

describe('@daffodil/commerce/versioning | daffVersioningAngularDefaultConditions', () => {
  it('uses the production condition when optimization is not set', () => {
    expect(daffVersioningAngularDefaultConditions(undefined)).toEqual(['module', 'production']);
  });

  it('uses the production condition when optimization is enabled', () => {
    expect(daffVersioningAngularDefaultConditions(true)).toEqual(['module', 'production']);
  });

  it('uses the development condition when optimization is disabled', () => {
    expect(daffVersioningAngularDefaultConditions(false)).toEqual(['module', 'development']);
  });

  it('uses the production condition when scripts optimization is enabled', () => {
    expect(daffVersioningAngularDefaultConditions({ scripts: true, styles: false })).toEqual(['module', 'production']);
  });

  it('uses the development condition when an optimization object does not enable scripts', () => {
    expect(daffVersioningAngularDefaultConditions({ styles: true })).toEqual(['module', 'development']);
  });
});

describe('@daffodil/commerce/versioning | daffVersioningAngularAppliesConditions', () => {
  it('is false before 22.3.2', () => {
    expect(daffVersioningAngularAppliesConditions('22.3.1')).toBe(false);
  });

  it('is true for 22.3.2', () => {
    expect(daffVersioningAngularAppliesConditions('22.3.2')).toBe(true);
  });

  it('is true for a later prerelease', () => {
    expect(daffVersioningAngularAppliesConditions('22.4.0-next.0')).toBe(true);
  });

  it('is true for a later major', () => {
    expect(daffVersioningAngularAppliesConditions('23.0.0')).toBe(true);
  });

  it('is false when the version cannot be parsed', () => {
    expect(daffVersioningAngularAppliesConditions('')).toBe(false);
  });
});

describe('@daffodil/commerce/versioning | daffVersioningAngularBuildVersion', () => {
  it('returns the version of the installed @angular/build', () => {
    expect(daffVersioningAngularBuildVersion()).toMatch(/^\d+\.\d+\.\d+/);
  });
});
