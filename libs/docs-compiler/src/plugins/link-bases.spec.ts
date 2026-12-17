import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsLinkBases } from './link-bases';

describe('daffDocsLinkBases', () => {
  const from = { collection: 'api', type: 'api', id: 'docs/api/driver/shopify/collection.json', title: 'Collection', path: '/docs/api/driver/shopify/Collection' };

  it('should resolve a root-relative link of a file that a glob matches against the URL of its base', () => {
    const plugin = daffDocsLinkBases([{ files: 'libs/driver/shopify/src/codegen/*.ts', url: 'https://shopify.dev' }]);

    expect(plugin.resolve?.link?.('/docs/api/storefront/latest/objects/Collection', from, '/libs/driver/shopify/src/codegen/generated-shopify-types.ts'))
      .toEqual('https://shopify.dev/docs/api/storefront/latest/objects/Collection');
  });

  it('should not add a second slash for a URL that ends with one', () => {
    const plugin = daffDocsLinkBases([{ files: 'docs/**', url: 'https://example.com/' }]);

    expect(plugin.resolve?.link?.('/about', from, '/docs/intro.md')).toEqual('https://example.com/about');
  });

  it('should use the first base whose glob matches', () => {
    const plugin = daffDocsLinkBases([
      { files: 'docs/shop/*.md', url: 'https://shop.example.com' },
      { files: 'docs/**', url: 'https://example.com' },
    ]);

    expect(plugin.resolve?.link?.('/about', from, '/docs/shop/intro.md')).toEqual('https://shop.example.com/about');
    expect(plugin.resolve?.link?.('/about', from, '/docs/guides/intro.md')).toEqual('https://example.com/about');
  });

  it('should not resolve a link of a file that no glob matches', () => {
    const plugin = daffDocsLinkBases([{ files: 'libs/driver/shopify/src/codegen/*.ts', url: 'https://shopify.dev' }]);

    expect(plugin.resolve?.link?.('/docs/apps/build/custom-data', from, '/libs/cart/src/facade.ts')).toBeUndefined();
  });

  it('should not resolve a relative or protocol-relative link, or a link without a source file', () => {
    const plugin = daffDocsLinkBases([{ files: '**', url: 'https://shopify.dev' }]);

    expect(plugin.resolve?.link?.('./drivers.md', from, '/docs/intro.md')).toBeUndefined();
    expect(plugin.resolve?.link?.('//cdn.example.com/a', from, '/docs/intro.md')).toBeUndefined();
    expect(plugin.resolve?.link?.('/docs/apps', from, undefined)).toBeUndefined();
  });
});
