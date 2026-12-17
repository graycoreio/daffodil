import {
  describe,
  expect,
  it,
} from 'vitest';

import { ogImagePath } from './image-path';
import { DaffDocKind } from '../contract';

describe('ogImagePath', () => {
  it('should mirror the path of a guide', () => {
    expect(ogImagePath({ kind: DaffDocKind.GUIDE, path: '/docs/guides/essentials/drivers', title: 'Drivers' })).toEqual('og/docs/guides/essentials/drivers.webp');
  });

  it('should mirror the path of a component', () => {
    expect(ogImagePath({ kind: DaffDocKind.COMPONENT, path: '/docs/design/components/button', title: 'Button' })).toEqual('og/docs/design/components/button.webp');
  });

  it('should mirror the path of a page whose section gives it no kind', () => {
    expect(ogImagePath({ path: '/handbook/intro', title: 'Intro' })).toEqual('og/handbook/intro.webp');
  });

  it('should be undefined for an explanation', () => {
    expect(ogImagePath({ kind: DaffDocKind.EXPLANATION, path: '/docs/explanations/architecture/search', title: 'Search' })).toBeUndefined();
  });

  it('should be undefined for a page without a title', () => {
    expect(ogImagePath({ path: '/handbook/intro', title: '' })).toBeUndefined();
  });
});
