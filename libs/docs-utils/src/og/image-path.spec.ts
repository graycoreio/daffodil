import {
  daffDocsGetOgImagePath,
  daffDocsHasOgImage,
} from './image-path';
import { DaffDocKind } from '../kind/public_api';

describe('@daffodil/docs-utils | daffDocsHasOgImage', () => {
  it('should be true for a guide', () => {
    expect(daffDocsHasOgImage({ kind: DaffDocKind.GUIDE, path: 'docs/guides/essentials/drivers' })).toBeTrue();
  });

  it('should be true for a component', () => {
    expect(daffDocsHasOgImage({ kind: DaffDocKind.COMPONENT, path: '/docs/design/components/button' })).toBeTrue();
  });

  it('should be false for an explanation', () => {
    expect(daffDocsHasOgImage({ kind: DaffDocKind.EXPLANATION, path: 'docs/explanations/architecture/search' })).toBeFalse();
  });

  it('should be false for an API doc', () => {
    expect(daffDocsHasOgImage({ kind: DaffDocKind.API, path: 'docs/api/cart/DaffCart' })).toBeFalse();
  });

  it('should be false for a doc without a path', () => {
    expect(daffDocsHasOgImage({ kind: DaffDocKind.GUIDE, path: '' })).toBeFalse();
  });

  it('should be false without a doc', () => {
    expect(daffDocsHasOgImage(undefined)).toBeFalse();
  });
});

describe('@daffodil/docs-utils | daffDocsGetOgImagePath', () => {
  it('should mirror the path of a guide', () => {
    expect(daffDocsGetOgImagePath({ kind: DaffDocKind.GUIDE, path: 'docs/guides/essentials/drivers' }))
      .toEqual('og/docs/guides/essentials/drivers.png');
  });

  it('should drop the leading slash of a path', () => {
    expect(daffDocsGetOgImagePath({ kind: DaffDocKind.COMPONENT, path: '/docs/design/components/button' }))
      .toEqual('og/docs/design/components/button.png');
  });

  it('should return the default image for an API doc', () => {
    expect(daffDocsGetOgImagePath({ kind: DaffDocKind.API, path: 'docs/api/cart/DaffCart' })).toEqual('og/default.png');
  });

  it('should return the default image without a doc', () => {
    expect(daffDocsGetOgImagePath(null)).toEqual('og/default.png');
  });
});
