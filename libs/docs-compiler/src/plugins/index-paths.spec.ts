import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsIndexPaths } from './index-paths';

describe('daffDocsIndexPaths', () => {
  const from = { collection: 'guides', type: 'article', id: 'intro', title: 'Intro', path: '/docs/guides/intro' };

  it('should resolve a link to one of the paths to the path itself', () => {
    const plugin = daffDocsIndexPaths(['/docs/design', '/docs/design/components']);

    expect(plugin.resolve?.link?.('/docs/design/components', from)).toEqual('/docs/design/components');
  });

  it('should not resolve a link to a path below one of the paths', () => {
    const plugin = daffDocsIndexPaths(['/docs/design']);

    expect(plugin.resolve?.link?.('/docs/design/button', from)).toBeUndefined();
  });

  it('should have a key that changes with the paths', () => {
    expect(daffDocsIndexPaths(['/a', '/b']).resolve?.key?.()).toEqual(daffDocsIndexPaths(['/b', '/a']).resolve?.key?.());
    expect(daffDocsIndexPaths(['/a']).resolve?.key?.()).not.toEqual(daffDocsIndexPaths(['/b']).resolve?.key?.());
  });
});
