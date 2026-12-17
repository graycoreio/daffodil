import {
  describe,
  expect,
  it,
} from 'vitest';

import { pathSegments } from './path-segments';

describe('pathSegments', () => {
  it('should split a path into its segments', () => {
    expect(pathSegments('docs/guides/essentials/drivers')).toEqual(['docs', 'guides', 'essentials', 'drivers']);
  });

  it('should ignore leading and trailing slashes', () => {
    expect(pathSegments('/docs/packages/cart/')).toEqual(['docs', 'packages', 'cart']);
  });

  it('should return no segments for an empty path', () => {
    expect(pathSegments('')).toEqual([]);
  });
});
