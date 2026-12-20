import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  DaffDocsApiRole,
  type DaffEmbeddedApiDoc,
} from '../contract';
import {
  pageFields,
  searchIndexEntry,
  searchIndexPath,
} from './serialize';

describe('pageFields', () => {
  it('should add the long description and API docs of a component doc', () => {
    expect(pageFields({
      collection: 'design',
      type: 'component',
      id: 'components/button',
      title: 'Button',
      path: '/docs/design/components/button',
      sourcePath: '/libs/design/button/README.md',
      sourceName: 'design',
      contents: '<p>Hi</p>',
      tableOfContents: [{ content: 'Button', slug: 'button', lvl: 1 }],
      breadcrumbs: [{ label: 'Docs', path: '/docs' }],
      longDescription: 'Buttons.',
      longDescriptionMarkdown: 'Buttons.',
      api: { component: [<DaffEmbeddedApiDoc>{ name: 'DaffButtonComponent', role: DaffDocsApiRole.COMPONENT }]},
      markdown: '# Button',
    })).toEqual({
      longDescription: 'Buttons.',
      api: { component: [{ name: 'DaffButtonComponent', role: 'component' }]},
    });
  });

  it('should add no fields to an article', () => {
    const fields = pageFields({
      collection: '/handbook',
      type: 'article',
      id: 'intro',
      title: 'Intro',
      path: '/handbook/intro',
      sourcePath: '/content/handbook/intro.md',
      sourceName: '/handbook',
      tableOfContents: [],
    });

    expect(JSON.stringify(fields)).toEqual('{}');
  });

  it('should add the install data of an article that shows install commands', () => {
    expect(pageFields({
      collection: '/docs/packages',
      type: 'article',
      id: 'cart',
      title: '@daffodil/cart',
      path: '/docs/packages/cart',
      sourcePath: '/libs/cart/README.md',
      sourceName: '/docs/packages',
      tableOfContents: [],
      installs: {
        '@daffodil/cart': {
          name: '@daffodil/cart',
          packages: [],
          testPackages: [],
          features: [],
          drivers: [],
          peers: { '@daffodil/cart': { requiredPeers: []}},
        },
      },
    })).toEqual({
      installs: {
        '@daffodil/cart': {
          name: '@daffodil/cart',
          packages: [],
          testPackages: [],
          features: [],
          drivers: [],
          peers: { '@daffodil/cart': { requiredPeers: []}},
        },
      },
    });
  });

  it('should throw for a component doc without API docs', () => {
    expect(() => pageFields({
      collection: 'design',
      type: 'component',
      id: 'components/button',
      title: 'Button',
      path: '/docs/design/components/button',
      sourcePath: '/libs/design/button/README.md',
      sourceName: 'design',
      tableOfContents: [],
      longDescription: 'Buttons.',
    })).toThrow('/libs/design/button/README.md');
  });

  it('should throw for a doc that its transform has not placed', () => {
    expect(() => pageFields({
      collection: 'guides',
      type: 'article',
      id: 'intro',
      title: 'Intro',
      sourcePath: '/docs/guides/intro.md',
      tableOfContents: [],
    })).toThrow('/docs/guides/intro.md');
  });
});

describe('searchIndexEntry', () => {
  it('should index a package doc with its package', () => {
    const json = JSON.stringify(searchIndexEntry({
      collection: 'packages',
      type: 'article',
      id: 'cart',
      title: '@daffodil/cart',
      path: '/docs/packages/cart',
      sourceName: 'packages',
      contents: '<p>Cart</p>',
      tableOfContents: [],
      package: '@daffodil/cart',
    }));

    expect(json).toEqual('{"id":"/docs/packages/cart","title":"@daffodil/cart","contents":"<p>Cart</p>","package":"@daffodil/cart"}');
  });

  it('should list the names of the symbols that a component page shows', () => {
    expect(searchIndexEntry({
      collection: 'design',
      type: 'component',
      id: 'components/button',
      title: 'Button',
      path: '/docs/design/components/button',
      sourceName: 'design',
      contents: '<p>Buttons</p>',
      tableOfContents: [],
      api: {
        component: [<DaffEmbeddedApiDoc>{ name: 'DaffButtonComponent', role: DaffDocsApiRole.COMPONENT }],
        type: [<DaffEmbeddedApiDoc>{ name: 'DaffButtonSize', role: DaffDocsApiRole.TYPE }],
      },
    })).toEqual({
      id: '/docs/design/components/button',
      title: 'Button',
      contents: '<p>Buttons</p>',
      package: undefined,
      symbols: ['DaffButtonComponent', 'DaffButtonSize'],
    });
  });
});

describe('searchIndexPath', () => {
  it('should put the entry in the search index folder, at the file of its page', () => {
    expect(searchIndexPath({
      collection: 'design',
      type: 'article',
      id: 'README',
      title: '@daffodil/design',
      path: '/docs/design/README',
      sourceName: 'design',
      tableOfContents: [],
    })).toEqual('docs/search-index/design/r_e_a_d_m_e_.json');
  });
});
