import {
  describe,
  expect,
  it,
} from 'vitest';

import { ogImagePath } from './image-path';

describe('ogImagePath', () => {
  it('should mirror the path of a guide', () => {
    expect(ogImagePath({ path: '/docs/guides/essentials/drivers', title: 'Drivers' })).toEqual('og/docs/guides/essentials/drivers.webp');
  });

  it('should have the file name of the page\'s file, which is safe on a case-insensitive file system', () => {
    expect(ogImagePath({ path: '/docs/api/cart/DaffCart', title: 'DaffCart' })).toEqual('og/docs/api/cart/d_affc_art.webp');
    expect(ogImagePath({ path: '/docs/api/cart/daffCart', title: 'daffCart' })).toEqual('og/docs/api/cart/daffc_art.webp');
  });

  it('should be undefined for a page without a title', () => {
    expect(ogImagePath({ path: '/handbook/intro', title: '' })).toBeUndefined();
  });
});
