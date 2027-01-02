import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsSerializeRecord } from './serialize';

describe('daffDocsSerializeRecord', () => {
  it('should describe a page by the description of its record', () => {
    const page = daffDocsSerializeRecord({
      collection: 'guides',
      type: 'article',
      id: 'drivers',
      title: 'Drivers',
      path: '/guides/drivers',
      description: 'Connect an Angular storefront to Magento or Shopify.',
      contents: '<h1>Drivers</h1>\n<p>Drivers connect a storefront to a platform.</p>',
    });

    expect(page.meta).toEqual({ description: 'Connect an Angular storefront to Magento or Shopify.' });
  });

  it('should describe a page without a description by its first paragraph', () => {
    const page = daffDocsSerializeRecord({
      collection: 'guides',
      type: 'article',
      id: 'drivers',
      title: 'Drivers',
      path: '/guides/drivers',
      contents: '<h1>Drivers</h1>\n<p>Drivers connect a storefront to a <a href="/guides/platforms">platform</a>.</p>',
    });

    expect(page.meta).toEqual({ description: 'Drivers connect a storefront to a platform.' });
  });

  it('should give a page the meta title of its record', () => {
    const page = daffDocsSerializeRecord({
      collection: 'guides',
      type: 'article',
      id: 'magento',
      title: 'Magento',
      path: '/guides/magento',
      metaTitle: 'Magento driver for Angular storefronts',
      description: 'Connect an Angular storefront to Magento.',
      contents: '<h1>Magento</h1>',
    });

    expect(page.title).toEqual('Magento');
    expect(page.meta).toEqual({
      title: 'Magento driver for Angular storefronts',
      description: 'Connect an Angular storefront to Magento.',
    });
  });

  it('should give a page without text the meta title of its record', () => {
    const page = daffDocsSerializeRecord({
      collection: 'guides',
      type: 'article',
      id: 'magento',
      title: 'Magento',
      path: '/guides/magento',
      metaTitle: 'Magento driver for Angular storefronts',
      contents: '<h1>Magento</h1>',
    });

    expect(page.meta).toEqual({ title: 'Magento driver for Angular storefronts' });
  });

  it('should leave out the meta of a page without text', () => {
    const page = daffDocsSerializeRecord({
      collection: 'guides',
      type: 'article',
      id: 'drivers',
      title: 'Drivers',
      path: '/guides/drivers',
      contents: '<h1>Drivers</h1>',
    });

    expect(page).not.toHaveProperty('meta');
  });

  it('should not let the fields of the collection replace the meta', () => {
    const page = daffDocsSerializeRecord(
      {
        collection: 'guides',
        type: 'article',
        id: 'drivers',
        title: 'Drivers',
        path: '/guides/drivers',
        description: 'Connect an Angular storefront to Magento or Shopify.',
      },
      () => ({ meta: { description: 'Other.' }, kind: 'guide' }),
    );

    expect(page.meta).toEqual({ description: 'Connect an Angular storefront to Magento or Shopify.' });
    expect(page.kind).toEqual('guide');
  });
});
