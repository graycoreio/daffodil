import { daffVersioningAngularDefaultConditions } from './angular-conditions';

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
