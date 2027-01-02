import { DaffDocType } from '@daffodil/docs-compiler/contract';

import { daffioGetBreadcrumbSchema } from './schema';

describe('daffioGetBreadcrumbSchema', () => {
  it('should list the breadcrumbs of the doc in order with absolute URLs', () => {
    expect(daffioGetBreadcrumbSchema('https://www.daff.io', {
      id: '/docs/packages/product/drivers',
      type: DaffDocType.ARTICLE,
      title: 'Drivers',
      path: '/docs/packages/product/drivers',
      sourcePath: '/libs/product/guides/drivers.md',
      breadcrumbs: [
        { label: 'Docs', path: '/docs' },
        { label: 'Packages', path: '/docs/packages' },
        { label: '@daffodil/product', path: '/docs/packages/product' },
        { label: 'Drivers', path: '/docs/packages/product/drivers' },
      ],
    })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Docs', item: 'https://www.daff.io/docs' },
        { '@type': 'ListItem', position: 2, name: 'Packages', item: 'https://www.daff.io/docs/packages' },
        { '@type': 'ListItem', position: 3, name: '@daffodil/product', item: 'https://www.daff.io/docs/packages/product' },
        { '@type': 'ListItem', position: 4, name: 'Drivers', item: 'https://www.daff.io/docs/packages/product/drivers' },
      ],
    });
  });

  it('should return undefined for a doc without breadcrumbs', () => {
    expect(daffioGetBreadcrumbSchema('https://www.daff.io', {
      id: '/docs/packages/product/drivers',
      type: DaffDocType.ARTICLE,
      title: 'Drivers',
      path: '/docs/packages/product/drivers',
      sourcePath: '/libs/product/guides/drivers.md',
      breadcrumbs: [],
    })).toBeUndefined();
  });

  it('should return undefined for a page without a doc', () => {
    expect(daffioGetBreadcrumbSchema('https://www.daff.io', undefined)).toBeUndefined();
  });
});
