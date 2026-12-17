import {
  describe,
  expect,
  it,
} from 'vitest';

import type { DaffDocsNavItem } from './nav-item';
import { daffDocsGenerateNavigationTrie } from './navigation-trie';

describe('DaffDocsNavigationTrie', () => {
  describe('transformation of a NavigationDocument[] into a NavigationTrie', () => {
    it('should work with one document', () => {
      const documents: DaffDocsNavItem[] = [
        { id: 'cart', title: 'Overview', path: '/cart' },
      ];

      const expected = {
        id: '',
        title: '',
        children: [{ id: 'cart', title: 'Overview', path: '/cart', children: []}],
      };

      expect(JSON.parse(JSON.stringify(daffDocsGenerateNavigationTrie(documents, { id: '', title: '' })))).toEqual(expected);
    });

    it('should work with nested documents', () => {
      const documents: DaffDocsNavItem[] = [
        { id: 'cart', title: '@daffodil/cart', path: '/cart' },
        { id: 'cart/install', title: 'Installing @daffodil/cart', path: '/cart/install' },
        { id: 'cart/testing', title: 'Testing Cart', path: '/cart/testing' },
      ];

      const expected = {
        id: '',
        title: '',
        children: [
          {
            id: 'cart',
            title: '@daffodil/cart',
            children: [
              { id: '', title: 'Overview', path: '/cart', children: []},
              { id: 'install', title: 'Installing @daffodil/cart', path: '/cart/install', children: []},
              { id: 'testing',  title: 'Testing Cart', path: '/cart/testing', children: []},
            ],
          },
        ],
      };

      expect(JSON.parse(JSON.stringify(daffDocsGenerateNavigationTrie(documents, { id: '', title: '' })))).toEqual(expected);
    });
  });

  describe('moving parent documents into overview documents if there are children', () => {
    it('should work with a simple example', () => {
      interface TitledDoc extends DaffDocsNavItem{
        title: string;
      }

      const documents: TitledDoc[] = [
        { id: 'cart', title: '@daffodil/cart', path: '/cart' },
        { id: 'cart/install', title: 'Installing @daffodil/cart', path: '/cart/install' },
        { id: 'cart/testing', title: 'Testing Cart', path: '/cart/testing' },
      ];

      const expected = {
        id: '',
        title: '',
        children: [
          {
            id: 'cart',
            title: '@daffodil/cart',
            children: [
              { id: '', title: 'Overview', path: '/cart', children: []},
              { id: 'install', title: 'Installing @daffodil/cart', path: '/cart/install', children: []},
              { id: 'testing',  title: 'Testing Cart', path: '/cart/testing', children: []},
            ],
          },
        ],
      };

      const result = daffDocsGenerateNavigationTrie(documents, { id: '', title: '' });
      expect(JSON.parse(JSON.stringify(result))).toEqual(expected);
    });

    it('it should sort children into alphabetic order by id', () => {
      interface TitledDoc extends DaffDocsNavItem{
        title: string;
      }

      const documents: TitledDoc[] = [
        { id: 'cart/install', title: 'Installing @daffodil/cart', path: '/cart/install' },
        { id: 'cart', title: '@daffodil/cart', path: '/cart' },
        { id: 'cart/testing', title: 'Testing Cart', path: '/cart/testing' },
      ];

      const expected = {
        id: '',
        title: '',
        children: [
          {
            id: 'cart',
            title: '@daffodil/cart',
            children: [
              { id: '', title: 'Overview', path: '/cart', children: []},
              { id: 'install', title: 'Installing @daffodil/cart', path: '/cart/install', children: []},
              { id: 'testing',  title: 'Testing Cart', path: '/cart/testing', children: []},
            ],
          },
        ],
      };

      expect(JSON.parse(JSON.stringify(daffDocsGenerateNavigationTrie(documents, { id: '', title: '' })))).toEqual(expected);
    });
  });

  describe('working with documents without parent documents', () => {
    it('create a tree with no titles', () => {
      const documents: DaffDocsNavItem[] = [
        { id: 'cart/install', title: 'Installing @daffodil/cart', path: '/cart/install' },
        { id: 'cart/testing', title: 'Testing Cart', path: '/cart/testing' },
      ];

      const expected = {
        id: '',
        title: '',
        children: [
          {
            id: 'cart',
            title: 'Cart',
            children: [
              { id: 'install', title: 'Installing @daffodil/cart', path: '/cart/install', children: []},
              { id: 'testing',  title: 'Testing Cart', path: '/cart/testing', children: []},
            ],
          },
        ],
      };
      const result = daffDocsGenerateNavigationTrie(documents, { id: '', title: '' });
      expect(JSON.parse(JSON.stringify(result))).toEqual(expected);
    });

    it('replaces dashes in folder names with spaces in the titles', () => {
      const documents: DaffDocsNavItem[] = [
        { id: 'developer-tools/workspace-configuration', title: 'Workspace configuration', path: '/developer-tools/workspace-configuration' },
      ];

      const expected = {
        id: '',
        title: '',
        children: [
          {
            id: 'developer-tools',
            title: 'Developer tools',
            children: [
              { id: 'workspace-configuration', title: 'Workspace configuration', path: '/developer-tools/workspace-configuration', children: []},
            ],
          },
        ],
      };
      expect(JSON.parse(JSON.stringify(daffDocsGenerateNavigationTrie(documents, { id: '', title: '' })))).toEqual(expected);
    });
  });

  it('should throw an exception if two documents with the same path are inserted', () => {
    const documents: DaffDocsNavItem[] = [
      { id: 'cart/testing', title: 'Installing @daffodil/cart', path: '/cart/testing' },
      { id: 'cart/testing', title: 'Testing Cart', path: '/cart/testing' },
    ];

    expect(() => daffDocsGenerateNavigationTrie(documents, { id: '', title: '' }))
      .toThrow(
        new Error('Error: attempted to insert a document with a duplicate path: /cart/testing'),
      );
  });

  it('should serialize the doc fields first, then children, and drop the path of nodes with children', () => {
    const documents: DaffDocsNavItem[] = [
      { id: 'cart', title: '@daffodil/cart', path: '/cart' },
      { id: 'cart/install', title: 'Installing @daffodil/cart', path: '/cart/install' },
    ];

    expect(JSON.stringify(daffDocsGenerateNavigationTrie(documents, { id: '', title: '' }).children)).toEqual(
      '[{"id":"cart","title":"@daffodil/cart","children":[' +
        '{"id":"","title":"Overview","path":"/cart","children":[]},' +
        '{"id":"install","title":"Installing @daffodil/cart","path":"/cart/install","children":[]}' +
      ']}]',
    );
  });
});
